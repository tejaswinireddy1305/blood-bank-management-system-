import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { createRequestLog, listRequestLogs } from '../controllers/requestLogController.js';

const router = Router();
router.post('/', protect, createRequestLog);
router.get('/', protect, listRequestLogs);
export default router;
