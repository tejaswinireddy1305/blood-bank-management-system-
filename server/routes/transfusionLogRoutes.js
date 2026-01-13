import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import TransfusionLog from '../models/TransfusionLog.js';

const router = Router();

router.get('/', protect, async (req, res) => {
  const docs = await TransfusionLog.find().sort({ createdAt: -1 });
  return res.json(docs);
});

router.post('/', protect, async (req, res) => {
  try {
    const doc = await TransfusionLog.create(req.body);
    return res.status(201).json(doc);
  } catch (e) {
    return res.status(400).json({ message: 'Invalid data' });
  }
});

export default router;
