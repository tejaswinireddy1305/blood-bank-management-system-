import Recipient from '../models/Recipient.js';

export async function createRecipient(req, res) {
  try {
    const recipient = await Recipient.create(req.body);
    return res.status(201).json(recipient);
  } catch (e) {
    return res.status(400).json({ message: 'Invalid data' });
  }
}

export async function listRecipients(req, res) {
  const recipients = await Recipient.find().sort({ createdAt: -1 });
  return res.json(recipients);
}
