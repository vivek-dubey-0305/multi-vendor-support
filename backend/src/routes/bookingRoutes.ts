import { Router } from 'express';
import * as bookingController from '../controllers/bookingController';
import { authenticateToken, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createBookingSchema } from '../validators/bookingValidators';

const router = Router();

router.use(authenticateToken);

router.post('/', requireRole('USER'), validateBody(createBookingSchema), bookingController.createBooking);
router.get('/my', requireRole('USER'), bookingController.getMyBookings);
router.get('/:id', bookingController.getBookingById);
router.patch('/:id/cancel', requireRole('USER'), bookingController.cancelBooking);

export default router;
