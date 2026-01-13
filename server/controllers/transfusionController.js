import Transfusion from '../models/Transfusion.js';

export async function createTransfusion(req, res) {
  try {
    const transfusion = await Transfusion.create(req.body);
    return res.status(201).json(transfusion);
  } catch (e) {
    return res.status(400).json({ message: 'Invalid data' });
  }
}

export async function listTransfusions(req, res) {
  const transfusions = await Transfusion.find()
    .sort({ createdAt: -1 })
    .populate('recipient')
    .populate('units.bloodUnit')
    .populate('performedBy');
  return res.json(transfusions);
}
