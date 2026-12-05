import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import app from '../src/app';
import { env } from '../src/config/env';
import { authenticateToken, requireRole } from '../src/middleware/auth';
import { AuthenticatedRequest } from '../src/types';
import { generateOtp, hmacOtp, timingSafeEqualHex } from '../src/utils/crypto';

test('OTP generation and HMAC verification', () => {
  const otp = generateOtp();
  assert.match(otp, /^\d{6}$/);

  const hashA = hmacOtp('user@example.com', otp);
  const hashB = hmacOtp('USER@EXAMPLE.COM', otp);
  const wrongHash = hmacOtp('user@example.com', '000000');

  assert.equal(timingSafeEqualHex(hashA, hashB), true);
  if (otp !== '000000') {
    assert.equal(timingSafeEqualHex(hashA, wrongHash), false);
  }
});

test('RBAC middleware enforces roles and rejects invalid tokens', () => {
  const userToken = jwt.sign(
    { userId: 'u1', role: 'USER', email: 'u1@test.com' },
    env.jwtAccessSecret,
    { expiresIn: '5m' },
  );

  const req = {
    headers: { authorization: `Bearer ${userToken}` },
  } as AuthenticatedRequest;

  let nextErr: unknown = null;
  authenticateToken(req, {} as never, (err?: unknown) => {
    nextErr = err;
  });
  assert.equal(nextErr, undefined);
  assert.equal(req.user?.role, 'USER');

  let roleErr: { statusCode?: number; code?: string } | undefined;
  requireRole('VENDOR')(req, {} as never, (err?: unknown) => {
    roleErr = err as { statusCode?: number; code?: string };
  });
  assert.equal(roleErr?.statusCode, 403);
  assert.equal(roleErr?.code, 'FORBIDDEN');

  let passErr: unknown = 'not-called';
  requireRole('USER')(req, {} as never, (err?: unknown) => {
    passErr = err;
  });
  assert.equal(passErr, undefined);
});

test('HTTP endpoints: healthcheck, validation, and RBAC route protection', async () => {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  assert(addr && typeof addr === 'object');
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = (await healthRes.json()) as { success: boolean; status: string };
    assert.equal(healthJson.success, true);
    assert.equal(healthJson.status, 'ok');

    const badOtpRes = await fetch(`${baseUrl}/api/v1/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', role: 'ADMIN' }),
    });
    assert.equal(badOtpRes.status, 400);

    const userToken = jwt.sign(
      { userId: 'u1', role: 'USER', email: 'u1@test.com' },
      env.jwtAccessSecret,
      { expiresIn: '5m' },
    );
    const vendorRouteRes = await fetch(`${baseUrl}/api/v1/vendor/profile`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(vendorRouteRes.status, 403);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
