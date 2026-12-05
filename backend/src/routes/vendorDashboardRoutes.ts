import { Router } from 'express';
import * as bookingController from '../controllers/bookingController';
import * as reviewController from '../controllers/reviewController';
import * as vendorController from '../controllers/vendorController';
import { authenticateToken, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { updateBookingStatusSchema } from '../validators/bookingValidators';
import {
  createServiceSchema,
  updateBusinessHoursSchema,
  updateServiceSchema,
  updateVendorProfileSchema,
} from '../validators/vendorValidators';

const router = Router();

router.use(authenticateToken, requireRole('VENDOR'));

router.get('/profile', vendorController.getOwnProfile);
router.patch('/profile', validateBody(updateVendorProfileSchema), vendorController.updateOwnProfile);
router.post('/services', validateBody(createServiceSchema), vendorController.addService);
router.patch('/services/:serviceId', validateBody(updateServiceSchema), vendorController.updateService);
router.delete('/services/:serviceId', vendorController.deleteService);
router.patch('/business-hours', validateBody(updateBusinessHoursSchema), vendorController.updateHours);

router.get('/reviews', reviewController.getOwnVendorReviews);
router.get('/bookings', bookingController.getVendorBookings);
router.patch(
  '/bookings/:id/status',
  validateBody(updateBookingStatusSchema),
  bookingController.updateVendorBookingStatus,
);

export default router;
