 import mongoose from 'mongoose';

 const donorSchema = new mongoose.Schema(
   {
     name: { type: String, required: true },
     bloodGroup: { type: String, required: true },
     phone: { type: String, required: true },
     email: { type: String, required: true },
     lastDonationDate: { type: Date, required: true },
     location: { type: String, required: true }
   },
   { timestamps: true }
 );

 export default mongoose.model('Donor', donorSchema);
