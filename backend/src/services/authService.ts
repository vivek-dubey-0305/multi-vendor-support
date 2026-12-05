import crypto from 'crypto';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { Otp } from '../models/Otp';
import { Session } from '../models/Session';
import { IUser, User } from '../models/User';
import { Vendor } from '../models/Vendor';
import { AuthPayload, UserRole } from '../types';
import { generateOtp, hmacOtp, sha256, timingSafeEqualHex } from '../utils/crypto';
import { AppError } from '../utils/errors';
import { deleteCloudinaryAsset } from './uploadService';
import { sendOtpEmail } from './emailService';

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function signAccessToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn as SignOptions['expiresIn'],
  });
}

function signRefreshToken(payload: AuthPayload, jti: string): string {
  return jwt.sign({ ...payload, jti }, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn as SignOptions['expiresIn'],
  });
}

async function issueTokens(user: IUser, deviceInfo = 'mobile') {
  const payload: AuthPayload = {
    userId: user._id.toString(),
    role: user.role,
    email: user.email,
  };

  const jti = crypto.randomBytes(16).toString('hex');
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload, jti);

  await Session.create({
    userId: user._id,
    refreshTokenHash: sha256(refreshToken),
    deviceInfo,
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  });

  return { accessToken, refreshToken };
}

function makeSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'vendor';
  return `${base}-${crypto.randomBytes(3).toString('hex')}`;
}

export async function requestOtp(email: string, role: UserRole) {
  const existingUser = await User.findOne({ email });
  if (existingUser && existingUser.role !== role) {
    throw new AppError(
      `This email is registered as ${existingUser.role}. Please login with the ${existingUser.role} role.`,
      403,
      'ROLE_MISMATCH',
    );
  }

  const latestOtp = await Otp.findOne({ email, consumedAt: { $exists: false } }).sort({
    createdAt: -1,
  });

  if (latestOtp) {
    const elapsed = Date.now() - latestOtp.createdAt.getTime();
    if (elapsed < RESEND_COOLDOWN_MS) {
      const retryAfter = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      throw new AppError(
        `Please wait ${retryAfter}s before requesting another OTP`,
        429,
        'OTP_COOLDOWN',
      );
    }
  }

  const otp = generateOtp();
  const otpHash = hmacOtp(email, otp);

  await Otp.create({
    email,
    otpHash,
    requestedRole: role,
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
  });

  await sendOtpEmail(email, otp);

  return {
    email,
    expiresInSeconds: OTP_TTL_MS / 1000,
    resendCooldownSeconds: RESEND_COOLDOWN_MS / 1000,
    isNewUser: !existingUser,
  };
}

export async function verifyOtp(params: {
  email: string;
  otp: string;
  role: UserRole;
  name?: string;
  businessName?: string;
  category?: string;
  deviceInfo?: string;
}) {
  const { email, otp, role, name, businessName, category, deviceInfo } = params;

  const otpDoc = await Otp.findOne({
    email,
    consumedAt: { $exists: false },
  }).sort({ createdAt: -1 });

  if (!otpDoc) {
    throw new AppError('No active OTP found. Please request a new code.', 400, 'OTP_NOT_FOUND');
  }

  if (otpDoc.expiresAt.getTime() < Date.now()) {
    throw new AppError('OTP has expired. Please request a new code.', 400, 'OTP_EXPIRED');
  }

  if (otpDoc.attempts >= MAX_OTP_ATTEMPTS) {
    throw new AppError(
      'Maximum verification attempts exceeded. Please request a new OTP.',
      429,
      'OTP_MAX_ATTEMPTS',
    );
  }

  const candidateHash = hmacOtp(email, otp);
  if (!timingSafeEqualHex(otpDoc.otpHash, candidateHash)) {
    otpDoc.attempts += 1;
    await otpDoc.save();
    throw new AppError('Invalid verification code', 400, 'OTP_INVALID');
  }

  if (otpDoc.requestedRole !== role) {
    throw new AppError('Requested role does not match OTP context', 403, 'ROLE_MISMATCH');
  }

  otpDoc.consumedAt = new Date();
  await otpDoc.save();

  let user = await User.findOne({ email });
  let isNewUser = false;

  if (user) {
    if (user.role !== role) {
      throw new AppError(
        `Account role is ${user.role} and cannot be changed`,
        403,
        'ROLE_MISMATCH',
      );
    }
    if (!user.isActive) {
      throw new AppError('Account is deactivated', 403, 'ACCOUNT_INACTIVE');
    }
    if (!user.isEmailVerified) {
      user.isEmailVerified = true;
      await user.save();
    }
  } else {
    isNewUser = true;
    const defaultName = name || email.split('@')[0];
    user = await User.create({
      email,
      name: defaultName,
      role,
      isEmailVerified: true,
      isActive: true,
    });

    if (role === 'VENDOR') {
      const bName = businessName || `${defaultName}'s Business`;
      await Vendor.create({
        ownerId: user._id,
        businessName: bName,
        slug: makeSlug(bName),
        category: category || 'Other Services',
        email,
        description: 'Welcome to our VendorHub profile!',
        businessHours: [
          { day: 'Mon', open: '09:00', close: '21:00', isClosed: false },
          { day: 'Tue', open: '09:00', close: '21:00', isClosed: false },
          { day: 'Wed', open: '09:00', close: '21:00', isClosed: false },
          { day: 'Thu', open: '09:00', close: '21:00', isClosed: false },
          { day: 'Fri', open: '09:00', close: '21:00', isClosed: false },
          { day: 'Sat', open: '10:00', close: '20:00', isClosed: false },
          { day: 'Sun', open: '10:00', close: '18:00', isClosed: true },
        ],
      });
    }
  }

  const tokens = await issueTokens(user, deviceInfo);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
      isEmailVerified: user.isEmailVerified,
    },
    isNewUser,
    ...tokens,
  };
}

export async function refreshTokens(refreshToken: string, deviceInfo = 'mobile') {
  let decoded: AuthPayload;
  try {
    decoded = jwt.verify(refreshToken, env.jwtRefreshSecret) as AuthPayload;
  } catch {
    throw new AppError('Invalid or expired refresh token', 401, 'INVALID_REFRESH_TOKEN');
  }

  const tokenHash = sha256(refreshToken);
  const session = await Session.findOne({ refreshTokenHash: tokenHash });

  if (!session || session.revokedAt || session.expiresAt.getTime() < Date.now()) {
    if (session && session.revokedAt) {
      await Session.updateMany(
        { userId: session.userId, revokedAt: { $exists: false } },
        { $set: { revokedAt: new Date() } },
      );
    }
    throw new AppError('Session has been revoked or expired', 401, 'SESSION_REVOKED');
  }

  const user = await User.findById(decoded.userId);
  if (!user || !user.isActive) {
    throw new AppError('User account not found or inactive', 401, 'UNAUTHORIZED');
  }

  session.revokedAt = new Date();
  await session.save();

  const tokens = await issueTokens(user, deviceInfo);
  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
    },
    ...tokens,
  };
}

export async function logout(userId: string, refreshToken?: string) {
  if (refreshToken) {
    await Session.updateOne(
      { userId, refreshTokenHash: sha256(refreshToken) },
      { $set: { revokedAt: new Date() } },
    );
  } else {
    await Session.updateMany(
      { userId, revokedAt: { $exists: false } },
      { $set: { revokedAt: new Date() } },
    );
  }
}

export async function getMe(userId: string) {
  const user = await User.findById(userId).select('-__v');
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }
  return user;
}

export async function updateMe(
  userId: string,
  updates: { name?: string; profileImage?: { secure_url: string; public_id: string; resource_type: string } },
) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  const oldPublicId = user.profileImage?.public_id;
  if (updates.name !== undefined) user.name = updates.name;
  if (updates.profileImage !== undefined) user.profileImage = updates.profileImage;

  await user.save();

  if (updates.profileImage && oldPublicId && oldPublicId !== updates.profileImage.public_id) {
    await deleteCloudinaryAsset(oldPublicId).catch(() => undefined);
  }

  return user;
}
