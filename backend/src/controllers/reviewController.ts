import { Request, Response } from 'express';
import * as reviewService from '../services/reviewService';
import { AuthenticatedRequest } from '../types';
import { asyncHandler } from '../utils/errors';

export const createReview = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await reviewService.createReview(req.user!.userId, req.body);
  res.status(201).json({ success: true, data });
});

export const getVendorReviews = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const data = await reviewService.getVendorReviews(String(req.params.id), page, limit);
  res.status(200).json({ success: true, data });
});

export const getOwnVendorReviews = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const data = await reviewService.getOwnVendorReviews(req.user!.userId, page, limit);
  res.status(200).json({ success: true, data });
});
