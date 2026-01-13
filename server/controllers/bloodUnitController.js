 import BloodUnit from '../models/BloodUnit.js';

 export async function createUnit(req, res) {
   try {
     const unit = await BloodUnit.create(req.body);
     return res.status(201).json(unit);
   } catch (e) {
     return res.status(400).json({ message: 'Invalid data' });
   }
 }

 export async function listUnits(req, res) {
   const units = await BloodUnit.find().sort({ createdAt: -1 });
   return res.json(units);
 }
