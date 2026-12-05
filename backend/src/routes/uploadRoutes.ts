import { Router } from 'express';
import { getSignature } from '../controllers/uploadController';
import { authenticateToken } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { uploadSignatureSchema } from '../validators/uploadValidators';

const router = Router();

router.post('/signature', authenticateToken, validateBody(uploadSignatureSchema), getSignature);

export default router;
