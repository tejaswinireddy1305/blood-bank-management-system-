 import mongoose from 'mongoose';

 const shortagePredictionSchema = new mongoose.Schema(
   {
     bloodGroup: { type: String, required: true },
     riskLevel: { type: String, enum: ['low', 'medium', 'high'], required: true },
     predictedDate: { type: Date },
     notes: { type: String }
   },
   { timestamps: true }
 );

 export default mongoose.model('ShortagePrediction', shortagePredictionSchema);
