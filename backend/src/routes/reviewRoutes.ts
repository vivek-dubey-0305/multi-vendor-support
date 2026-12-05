import { Router } from 'express';
import * as reviewController from '../controllers/reviewController';
import { authenticateToken, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { createReviewSchema } from '../validators/reviewValidators';

const router = Router();

router.post(
  '/',
  authenticateToken,
  requireRole('USER'),
  validateBody(createReviewSchema),
  reviewController.createReview,
);

export default router;
