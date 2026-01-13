 // inventoryByGroup: { [bg]: number }
// demandPerDay: { [bg]: number }  // estimated avg units/day consumption
// thresholdDays: number            // desired minimum days of cover
export function predictShortages(inventoryByGroup = {}, demandPerDay = {}, thresholdDays = 40) {
  const groups = Array.from(new Set([...Object.keys(inventoryByGroup), ...Object.keys(demandPerDay)]));
  const results = groups.map((bg) => {
    const stock = Number(inventoryByGroup[bg] || 0);
    const demand = Math.max(0, Number(demandPerDay[bg] || 0));
    const daysCover = demand > 0 ? stock / demand : Infinity;
    let riskLevel = 'low';
    if (daysCover < 20) riskLevel = 'high';
    else if (daysCover < thresholdDays) riskLevel = 'medium';
    // If below threshold, estimate when net stock will drop under thresholdDays
    let daysToThreshold = null;
    if (isFinite(daysCover) && daysCover < thresholdDays && demand > 0) {
      daysToThreshold = Math.max(0, Math.ceil(stock - thresholdDays * demand) / demand);
    }
    return { bloodGroup: bg, stock, demandPerDay: demand, daysCover, riskLevel, daysToThreshold };
  });
  // Sort by worst first
  return results.sort((a, b) => (a.daysCover === b.daysCover ? 0 : a.daysCover - b.daysCover));
}

export function outreachPlan(predictions = []) {
  // Produce actionable steps for medium/high risk groups
  return predictions
    .filter((p) => p.riskLevel !== 'low')
    .map((p) => {
      const targetDays = 40;
      const neededUnits = Math.max(0, Math.ceil(targetDays * p.demandPerDay - p.stock));
      const title = `${p.bloodGroup}: ${p.riskLevel.toUpperCase()} risk — need ~${neededUnits} units to reach ${targetDays} days`;
      const steps = [
        `Schedule outreach to prior ${p.bloodGroup} donors`,
        `Prioritize collection drives within next ${p.riskLevel === 'high' ? 7 : 14} days`,
        `Coordinate with hospitals to defer non-urgent usage for ${p.bloodGroup}`,
      ];
      return { bloodGroup: p.bloodGroup, title, neededUnits, daysCover: p.daysCover, steps };
    });
}
