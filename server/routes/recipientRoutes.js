import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { createRecipient, listRecipients } from '../controllers/recipientController.js';

const router = Router();
router.post('/', protect, createRecipient);
router.get('/', protect, listRecipients);
export default router;
