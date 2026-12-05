import { Request, Response } from 'express';
import * as authService from '../services/authService';
import { AuthenticatedRequest } from '../types';
import { asyncHandler } from '../utils/errors';

export const requestOtp = asyncHandler(async (req: Request, res: Response) => {
  const { email, role } = req.body;
  const data = await authService.requestOtp(email, role);
  res.status(200).json({ success: true, data });
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const data = await authService.verifyOtp(req.body);
  res.status(200).json({ success: true, data });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken, deviceInfo } = req.body;
  const data = await authService.refreshTokens(refreshToken, deviceInfo);
  res.status(200).json({ success: true, data });
});

export const logout = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await authService.logout(req.user!.userId, req.body?.refreshToken);
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

export const me = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await authService.getMe(req.user!.userId);
  res.status(200).json({ success: true, data: user });
});

export const updateMe = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await authService.updateMe(req.user!.userId, req.body);
  res.status(200).json({ success: true, data: user });
});
