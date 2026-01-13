 import { Router } from 'express';
 import { protect } from '../middleware/auth.js';
 import { createUnit, listUnits } from '../controllers/bloodUnitController.js';

 const router = Router();
 router.post('/', protect, createUnit);
 router.get('/', protect, listUnits);
 export default router;
