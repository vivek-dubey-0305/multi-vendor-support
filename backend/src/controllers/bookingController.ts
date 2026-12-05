import { Response } from 'express';
import * as bookingService from '../services/bookingService';
import { AuthenticatedRequest } from '../types';
import { asyncHandler } from '../utils/errors';

export const createBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await bookingService.createBooking(req.user!.userId, req.body);
  res.status(201).json({ success: true, data });
});

export const getMyBookings = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const data = await bookingService.getMyBookings(req.user!.userId, page, limit);
  res.status(200).json({ success: true, data });
});

export const getBookingById = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await bookingService.getBookingById(String(req.params.id), req.user!.userId);
  res.status(200).json({ success: true, data });
});

export const cancelBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await bookingService.cancelBooking(String(req.params.id), req.user!.userId);
  res.status(200).json({ success: true, data });
});

export const getVendorBookings = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const data = await bookingService.getVendorBookings(req.user!.userId, page, limit);
  res.status(200).json({ success: true, data });
});

export const updateVendorBookingStatus = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const data = await bookingService.updateVendorBookingStatus(
      req.user!.userId,
      String(req.params.id),
      req.body.status,
    );
    res.status(200).json({ success: true, data });
  },
);
