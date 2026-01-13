import mongoose from 'mongoose';

const recipientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    patientId: { type: String, required: true, unique: true },
    bloodGroup: { type: String, required: true },
    dob: { type: Date },
    sex: { type: String, enum: ['male', 'female', 'other'] },
    hospital: { type: String },
    ward: { type: String },
    contact: { type: String }
  },
  { timestamps: true }
);

export default mongoose.model('Recipient', recipientSchema);
