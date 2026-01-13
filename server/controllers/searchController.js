import Donor from '../models/Donor.js';
import Recipient from '../models/Recipient.js';
import BloodUnit from '../models/BloodUnit.js';
import BloodRequest from '../models/BloodRequest.js';
import Transfusion from '../models/Transfusion.js';

function escapeRegex(s = '') {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function globalSearch(req, res) {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) return res.json({ donors: [], recipients: [], bloodUnits: [], requests: [], transfusions: [] });
    const rx = new RegExp(escapeRegex(q), 'i');

    const [donors, recipients, bloodUnits, requests, transfusions] = await Promise.all([
      Donor.find({
        $or: [
          { name: rx },
          { email: rx },
          { phone: rx },
          { location: rx },
          { bloodGroup: rx },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      Recipient.find({
        $or: [
          { name: rx },
          { patientId: rx },
          { bloodGroup: rx },
          { hospital: rx },
          { ward: rx },
          { contact: rx },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      BloodUnit.find({
        $or: [
          { bloodGroup: rx },
          { source: rx },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      BloodRequest.find({
        $or: [
          { reason: rx },
          { bloodGroup: rx },
          { status: rx },
          { priority: rx },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('recipient', 'name patientId bloodGroup')
        .lean(),
      Transfusion.find({
        $or: [
          { indication: rx },
          { outcome: rx },
        ],
      })
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('recipient', 'name patientId bloodGroup')
        .lean(),
    ]);

    return res.json({ donors, recipients, bloodUnits, requests, transfusions });
  } catch (e) {
    return res.status(500).json({ message: e?.message || 'Search failed' });
  }
}
