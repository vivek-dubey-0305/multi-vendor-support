import { Router } from 'express';
import * as authController from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';
import { otpLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/validate';
import {
  logoutSchema,
  refreshSchema,
  requestOtpSchema,
  updateProfileSchema,
  verifyOtpSchema,
} from '../validators/authValidators';

const router = Router();

router.post('/request-otp', otpLimiter, validateBody(requestOtpSchema), authController.requestOtp);
router.post('/verify-otp', otpLimiter, validateBody(verifyOtpSchema), authController.verifyOtp);
router.post('/refresh', validateBody(refreshSchema), authController.refresh);
router.post('/logout', authenticateToken, validateBody(logoutSchema), authController.logout);
router.get('/me', authenticateToken, authController.me);
router.patch('/me', authenticateToken, validateBody(updateProfileSchema), authController.updateMe);

export default router;
