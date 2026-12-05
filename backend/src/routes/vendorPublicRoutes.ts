import { Router } from 'express';
import * as reviewController from '../controllers/reviewController';
import * as vendorController from '../controllers/vendorController';
import { validateQuery } from '../middleware/validate';
import { listVendorsQuerySchema } from '../validators/vendorValidators';

const router = Router();

router.get('/', validateQuery(listVendorsQuerySchema), vendorController.listVendors);
router.get('/:id', vendorController.getVendorById);
router.get('/:id/services', vendorController.getVendorServices);
router.get('/:id/slots', vendorController.getAvailableSlots);
router.get('/:id/reviews', reviewController.getVendorReviews);

export default router;
