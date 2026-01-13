 import { Router } from 'express';
 import { protect } from '../middleware/auth.js';
 import { createDonor, listDonors } from '../controllers/donorController.js';

 const router = Router();
 router.post('/', protect, createDonor);
 router.get('/', protect, listDonors);
 export default router;
