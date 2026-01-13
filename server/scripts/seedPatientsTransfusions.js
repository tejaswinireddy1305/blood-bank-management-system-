import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Recipient from '../models/Recipient.js';
import Transfusion from '../models/Transfusion.js';
import BloodUnit from '../models/BloodUnit.js';
import Staff from '../models/Staff.js';

dotenv.config();

async function run() {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error('MONGO_URI not set');
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    const [anyUnit] = await BloodUnit.find().limit(1);
    if (!anyUnit) throw new Error('No BloodUnit found. Please create a blood unit first.');

    const [anyStaff] = await Staff.find().limit(1);
    const performedBy = anyStaff?._id || null;

    // Seed recipients
    const recipientsSeed = [
      {
        name: 'Jane Doe',
        patientId: 'PID-001',
        bloodGroup: 'O+',
        dob: new Date('1990-01-01'),
        sex: 'female',
        hospital: 'City Hospital',
        ward: 'ICU',
        contact: '9876543210',
      },
      {
        name: 'Rahul Kumar',
        patientId: 'PID-002',
        bloodGroup: 'A-',
        dob: new Date('1985-08-15'),
        sex: 'male',
        hospital: 'General Hospital',
        ward: 'Ward 3',
        contact: '9812345678',
      }
    ];

    const insertedRecipients = await Recipient.insertMany(recipientsSeed, { ordered: false }).catch((e) => {
      console.warn('Recipient insert warning:', e?.message || e);
      return Recipient.find({ patientId: { $in: recipientsSeed.map(r => r.patientId) } });
    });

    console.log(`Recipients ready: ${insertedRecipients.length}`);

    // Seed one transfusion per first recipient
    const rec = insertedRecipients[0];
    if (!rec) throw new Error('No recipient inserted or found');

    const transfusionDoc = await Transfusion.create({
      recipient: rec._id,
      units: [{ bloodUnit: anyUnit._id, volumeMl: 350 }],
      indication: 'Anemia',
      dateStarted: new Date(),
      performedBy,
      outcome: 'Stable',
    });

    console.log('Created transfusion:', transfusionDoc._id.toString());
    console.log('Done. You can refresh Compass to see recipients and transfusions collections.');
  } catch (e) {
    console.error('Seed failed:', e?.message || e);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

run();
