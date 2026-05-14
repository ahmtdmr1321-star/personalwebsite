function estimateRevenueCents(distanceMeters = 0) {
  const baseFareCents = 450;
  const centsPerKm = 220;
  const distanceKm = Math.max(Number(distanceMeters) || 0, 0) / 1000;
  return Math.round(baseFareCents + distanceKm * centsPerKm);
}

module.exports = { estimateRevenueCents };
