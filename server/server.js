 import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import donorRoutes from './routes/donorRoutes.js';
import bloodUnitRoutes from './routes/bloodUnitRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import recipientRoutes from './routes/recipientRoutes.js';
import transfusionRoutes from './routes/transfusionRoutes.js';
import requestLogRoutes from './routes/requestLogRoutes.js';
import transfusionLogRoutes from './routes/transfusionLogRoutes.js';
import searchRoutes from './routes/searchRoutes.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.send('BBMS API up'));
app.use('/api/auth', authRoutes);
app.use('/api/donors', donorRoutes);
app.use('/api/blood-units', bloodUnitRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/recipients', recipientRoutes);
app.use('/api/transfusions', transfusionRoutes);
app.use('/api/request-logs', requestLogRoutes);
app.use('/api/transfusion-logs', transfusionLogRoutes);
app.use('/api/search', searchRoutes);

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    if (!process.env.MONGO_URI) {
      console.error('MONGO_URI is not set in environment. Please define it in .env');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected successfully');

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (e) {
    console.error('Failed to start server:', e?.message || e);
    process.exit(1);
  }
}

start();
