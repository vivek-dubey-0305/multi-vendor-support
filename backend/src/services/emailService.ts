import { Resend } from 'resend';
import { env } from '../config/env';
import { buildOtpEmailHtml, buildOtpEmailText } from '../templates/otpEmail';
import { AppError } from '../utils/errors';

const resend = env.resendApiKey ? new Resend(env.resendApiKey) : null;

export async function sendOtpEmail(to: string, otp: string): Promise<void> {
  if (!resend) {
    if (env.isProd) {
      throw new AppError('Email service is not configured', 500, 'EMAIL_NOT_CONFIGURED');
    }
    return;
  }

  const { error } = await resend.emails.send({
    from: env.resendFromEmail,
    to,
    subject: 'Your VendorHub Verification Code',
    html: buildOtpEmailHtml(otp),
    text: buildOtpEmailText(otp),
  });

  if (error) {
    throw new AppError('Failed to send verification email', 502, 'EMAIL_SEND_FAILED');
  }
}
