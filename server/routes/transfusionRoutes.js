import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { createTransfusion, listTransfusions } from '../controllers/transfusionController.js';

const router = Router();
router.post('/', protect, createTransfusion);
router.get('/', protect, listTransfusions);
export default router;
