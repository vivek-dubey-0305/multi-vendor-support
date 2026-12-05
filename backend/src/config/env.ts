import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const isProd = process.env.NODE_ENV === 'production';

function getSecret(name: string, devFallback: string): string {
  const val = process.env[name]?.trim();
  if (val && !val.startsWith('replace_with_')) {
    return val;
  }
  if (isProd) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return devFallback;
}

const devSeed = crypto.createHash('sha256').update(process.cwd()).digest('hex');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT) || 5000,
  corsOrigin: process.env.CORS_ORIGIN || '*',
  mongodbUri: process.env.MONGODB_URI || '',
  jwtAccessSecret: getSecret('JWT_ACCESS_SECRET', `dev_access_${devSeed}`),
  jwtRefreshSecret: getSecret('JWT_REFRESH_SECRET', `dev_refresh_${devSeed}`),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  otpHmacSecret: getSecret('OTP_HMAC_SECRET', `dev_otp_${devSeed}`),
  resendApiKey: process.env.RESEND_API_KEY || '',
  resendFromEmail: process.env.RESEND_FROM_EMAIL || 'VendorHub <onboarding@resend.dev>',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
};
