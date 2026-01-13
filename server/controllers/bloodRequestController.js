import BloodRequest from '../models/BloodRequest.js';

export async function createRequest(req, res) {
  try {
    const doc = await BloodRequest.create(req.body);
    return res.status(201).json(doc);
  } catch (e) {
    return res.status(400).json({ message: 'Invalid data' });
  }
}

export async function listRequests(req, res) {
  const docs = await BloodRequest.find().sort({ createdAt: -1 }).populate('recipient').populate('requestedBy');
  return res.json(docs);
}
