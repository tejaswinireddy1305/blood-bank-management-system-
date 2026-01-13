import BloodUnit from '../models/BloodUnit.js';
import Donor from '../models/Donor.js';
import Staff from '../models/Staff.js';
import BloodRequest from '../models/BloodRequest.js';
import RequestLog from '../models/RequestLog.js';
import { predictShortages, outreachPlan } from '../utils/shortagePredictor.js';

export async function getDashboardData(req, res) {
  try {
    const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000);

    const [donorsCount, units, activeUsersCount, pendingFromRequests] = await Promise.all([
      Donor.countDocuments({}),
      BloodUnit.find().sort({ createdAt: -1 }).lean(),
      Staff.countDocuments({ lastLogin: { $gte: fifteenMinAgo } }),
      BloodRequest.aggregate([
        { $match: { status: { $in: ['pending', 'approved'] } } },
        { $group: { _id: null, total: { $sum: '$unitsRequested' } } },
      ]),
    ]);

    const totalAvailableUnits = units.reduce((sum, u) => sum + (Number(u.quantity) || 0), 0);

    const now = new Date();
    const in30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const expiringUnits = units
      .filter(u => u.expiryDate && new Date(u.expiryDate) <= in30)
      .slice(0, 10)
      .map(u => ({
        _id: u._id,
        label: `Unit ${u.bloodGroup}`,
        daysLeft: Math.max(0, Math.ceil((new Date(u.expiryDate) - now) / (24 * 60 * 60 * 1000))),
      }));

    const recentUnits = units.slice(0, 5).map(u => ({
      _id: u._id,
      source: u.source,
      bloodGroup: u.bloodGroup,
    }));

    // Compute pending units (fallback to RequestLog if there are no formal BloodRequests)
    let pendingUnits = Array.isArray(pendingFromRequests) && pendingFromRequests.length ? (pendingFromRequests[0].total || 0) : 0;
    if (!pendingUnits) {
      const fromLogs = await RequestLog.aggregate([{ $group: { _id: null, total: { $sum: '$units' } } }]);
      pendingUnits = Array.isArray(fromLogs) && fromLogs.length ? (fromLogs[0].total || 0) : 0;
    }

    // Build inventory and demand maps
    const inventoryByGroup = units.reduce((acc, u) => {
      acc[u.bloodGroup] = (acc[u.bloodGroup] || 0) + (Number(u.quantity) || 0);
      return acc;
    }, {});
    // Estimate demand per day from RequestLog for last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const demandAgg = await RequestLog.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: '$bloodGroup', total: { $sum: '$units' } } },
    ]);
    const demandPerDay = Object.fromEntries(
      demandAgg.map((d) => [d._id, (Number(d.total) || 0) / 30])
    );
    const predictions = predictShortages(inventoryByGroup, demandPerDay, 40);

    return res.json({
      totalDonors: donorsCount,
      totalAvailableUnits,
      pendingUnits,
      activeUsers: activeUsersCount,
      recentUnits,
      expiringUnits,
      predictions,
    });
  } catch (e) {
    return res.status(500).json({ message: e?.message || 'Failed to compute dashboard' });
  }
}

export async function runUrgentNeedAI(req, res) {
  const units = await BloodUnit.find();
  const inventoryByGroup = units.reduce((acc, u) => {
    acc[u.bloodGroup] = (acc[u.bloodGroup] || 0) + (Number(u.quantity) || 0);
    return acc;
  }, {});
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const demandAgg = await RequestLog.aggregate([
    { $match: { createdAt: { $gte: thirtyDaysAgo } } },
    { $group: { _id: '$bloodGroup', total: { $sum: '$units' } } },
  ]);
  const demandPerDay = Object.fromEntries(
    demandAgg.map((d) => [d._id, (Number(d.total) || 0) / 30])
  );
  const predictions = predictShortages(inventoryByGroup, demandPerDay, 40);
  const actions = outreachPlan(predictions);
  return res.json({ actions });
}
