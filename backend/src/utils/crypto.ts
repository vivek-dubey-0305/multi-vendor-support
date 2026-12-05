import crypto from 'crypto';
import { env } from '../config/env';

export function generateOtp(): string {
  const num = crypto.randomInt(0, 1_000_000);
  return num.toString().padStart(6, '0');
}

export function hmacOtp(email: string, otp: string): string {
  return crypto
    .createHmac('sha256', env.otpHmacSecret)
    .update(`${email.toLowerCase()}:${otp}`)
    .digest('hex');
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
