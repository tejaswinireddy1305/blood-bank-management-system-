import RequestLog from '../models/RequestLog.js';

export async function createRequestLog(req, res) {
  try {
    const doc = await RequestLog.create(req.body);
    return res.status(201).json(doc);
  } catch (e) {
    return res.status(400).json({ message: 'Invalid data' });
  }
}

export async function listRequestLogs(req, res) {
  const docs = await RequestLog.find().sort({ createdAt: -1 });
  return res.json(docs);
}
