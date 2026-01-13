 import Donor from '../models/Donor.js';

 export async function createDonor(req, res) {
   try {
     const donor = await Donor.create(req.body);
     return res.status(201).json(donor);
   } catch (e) {
     return res.status(400).json({ message: 'Invalid data' });
   }
 }

 export async function listDonors(req, res) {
   const donors = await Donor.find().sort({ createdAt: -1 });
   return res.json(donors);
 }
