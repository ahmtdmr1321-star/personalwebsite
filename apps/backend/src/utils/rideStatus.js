const RideStatus = {
  WAITING: 'WARTET_AUF_BESTAETIGUNG',
  ACCEPTED: 'ANGENOMMEN',
  DRIVER_EN_ROUTE: 'FAHRER_UNTERWEGS',
  ARRIVED: 'ANGEKOMMEN',
  STARTED: 'FAHRT_GESTARTET',
  COMPLETED: 'FAHRT_BEENDET',
  REJECTED: 'ABGELEHNT',
  CANCELLED: 'STORNIERT'
};

const statusLabels = {
  [RideStatus.WAITING]: 'Wartet auf Bestätigung',
  [RideStatus.ACCEPTED]: 'Angenommen',
  [RideStatus.DRIVER_EN_ROUTE]: 'Fahrer unterwegs',
  [RideStatus.ARRIVED]: 'Ankunft',
  [RideStatus.STARTED]: 'Fahrt gestartet',
  [RideStatus.COMPLETED]: 'Fahrt beendet',
  [RideStatus.REJECTED]: 'Abgelehnt',
  [RideStatus.CANCELLED]: 'Storniert'
};

const driverTransitions = {
  [RideStatus.ACCEPTED]: ['accepted_at'],
  [RideStatus.DRIVER_EN_ROUTE]: ['driver_en_route_at'],
  [RideStatus.ARRIVED]: ['arrived_at'],
  [RideStatus.STARTED]: ['started_at'],
  [RideStatus.COMPLETED]: ['completed_at'],
  [RideStatus.REJECTED]: ['cancelled_at'],
  [RideStatus.CANCELLED]: ['cancelled_at']
};

module.exports = { RideStatus, statusLabels, driverTransitions };
