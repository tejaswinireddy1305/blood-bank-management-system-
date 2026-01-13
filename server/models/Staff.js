 import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'staff'], default: 'staff' },
    lastLogin: { type: Date }
  },
  { timestamps: true }
);

export default mongoose.model('Staff', staffSchema);
