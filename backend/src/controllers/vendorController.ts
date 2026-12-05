import { Request, Response } from 'express';
import * as vendorService from '../services/vendorService';
import { AuthenticatedRequest } from '../types';
import { AppError, asyncHandler } from '../utils/errors';

export const listVendors = asyncHandler(async (req: Request, res: Response) => {
  const data = await vendorService.listVendors(req.query as never);
  res.status(200).json({ success: true, data });
});

export const getVendorById = asyncHandler(async (req: Request, res: Response) => {
  const data = await vendorService.getVendorById(String(req.params.id));
  res.status(200).json({ success: true, data });
});

export const getVendorServices = asyncHandler(async (req: Request, res: Response) => {
  const data = await vendorService.getVendorServices(String(req.params.id));
  res.status(200).json({ success: true, data });
});

export const getAvailableSlots = asyncHandler(async (req: Request, res: Response) => {
  const date = typeof req.query.date === 'string' ? req.query.date : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new AppError('Valid date (YYYY-MM-DD) is required', 400, 'VALIDATION_ERROR');
  }
  const data = await vendorService.getAvailableSlots(String(req.params.id), date);
  res.status(200).json({ success: true, data });
});

export const getOwnProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await vendorService.getOwnVendorProfile(req.user!.userId);
  res.status(200).json({ success: true, data });
});

export const updateOwnProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await vendorService.updateOwnVendorProfile(req.user!.userId, req.body);
  res.status(200).json({ success: true, data });
});

export const addService = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await vendorService.addVendorService(req.user!.userId, req.body);
  res.status(201).json({ success: true, data });
});

export const updateService = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await vendorService.updateVendorService(
    req.user!.userId,
    String(req.params.serviceId),
    req.body,
  );
  res.status(200).json({ success: true, data });
});

export const deleteService = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  await vendorService.deleteVendorService(req.user!.userId, String(req.params.serviceId));
  res.status(200).json({ success: true, message: 'Service deleted' });
});

export const updateHours = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const data = await vendorService.updateBusinessHours(
    req.user!.userId,
    req.body.businessHours,
  );
  res.status(200).json({ success: true, data });
});
