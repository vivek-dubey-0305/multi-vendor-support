export function buildOtpEmailHtml(otp: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
      <h2 style="color: #0f172a; margin-bottom: 8px;">VendorHub</h2>
      <p style="color: #475569; margin-top: 0;">Welcome to VendorHub!</p>
      <p style="color: #334155;">Your verification code is:</p>
      <div style="font-size: 32px; font-weight: 700; letter-spacing: 6px; color: #1d4ed8; background: #eff6ff; padding: 16px; text-align: center; border-radius: 8px; margin: 16px 0;">
        ${otp}
      </div>
      <p style="color: #475569; font-size: 14px;">This code expires in <strong>5 minutes</strong>.</p>
      <p style="color: #94a3b8; font-size: 12px;">Do not share this code with anyone.</p>
    </div>
  `;
}

export function buildOtpEmailText(otp: string): string {
  return [
    'Welcome to VendorHub!',
    '',
    'Your verification code is:',
    '',
    otp,
    '',
    'This code expires in 5 minutes.',
    '',
    'Do not share this code with anyone.',
  ].join('\n');
}
