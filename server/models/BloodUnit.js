 import mongoose from 'mongoose';

 const bloodUnitSchema = new mongoose.Schema(
   {
     bloodGroup: { type: String, required: true },
     quantity: { type: Number, required: true, default: 0 },
     expiryDate: { type: Date, required: true },
     source: { type: String, required: true }
   },
   { timestamps: true }
 );

 export default mongoose.model('BloodUnit', bloodUnitSchema);
