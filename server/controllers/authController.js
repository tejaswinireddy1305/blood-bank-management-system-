 import bcrypt from 'bcryptjs';
import Staff from '../models/Staff.js';
import generateToken from '../utils/generateToken.js';

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    const exists = await Staff.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User exists' });
    const hashed = await bcrypt.hash(password, 10);
    const user = await Staff.create({ name, email, password: hashed });
    return res.status(201).json({ token: generateToken(user._id) });
  } catch (e) {
    return res.status(500).json({ message: 'Server error' });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await Staff.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
    // mark last login
    user.lastLogin = new Date();
    await user.save();
    return res.json({ token: generateToken(user._id) });
  } catch (e) {
    return res.status(500).json({ message: 'Server error' });
  }
}
