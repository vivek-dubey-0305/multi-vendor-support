import { Response } from 'express';
import { createUploadSignature } from '../services/uploadService';
import { AuthenticatedRequest } from '../types';
import { asyncHandler } from '../utils/errors';

export const getSignature = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = createUploadSignature(req.user!.userId, req.body.folder);
  res.status(200).json({ success: true, data });
});
