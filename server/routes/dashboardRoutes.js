 import { Router } from 'express';
 import { protect } from '../middleware/auth.js';
 import { getDashboardData, runUrgentNeedAI } from '../controllers/dashboardController.js';

 const router = Router();
 router.get('/', protect, getDashboardData);
 router.post('/urgent-need', protect, runUrgentNeedAI);
 export default router;
