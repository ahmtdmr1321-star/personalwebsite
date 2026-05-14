const { pool } = require('../db/pool');

async function getDashboard() {
  const [
    rideTotals,
    activeDrivers,
    revenue,
    dailyRides
  ] = await Promise.all([
    pool.query(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE status IN ('WARTET_AUF_BESTAETIGUNG','ANGENOMMEN','FAHRER_UNTERWEGS','ANGEKOMMEN','FAHRT_GESTARTET'))::int AS active,
         COUNT(*) FILTER (WHERE status = 'FAHRT_BEENDET')::int AS completed,
         COUNT(*) FILTER (WHERE status IN ('STORNIERT','ABGELEHNT'))::int AS cancelled
       FROM rides`
    ),
    pool.query(`SELECT COUNT(*)::int AS total FROM drivers WHERE active = TRUE`),
    pool.query(
      `SELECT COALESCE(SUM(estimated_revenue_cents), 0)::int AS cents
         FROM rides
        WHERE status = 'FAHRT_BEENDET'`
    ),
    pool.query(
      `SELECT TO_CHAR(day, 'YYYY-MM-DD') AS date, COALESCE(counts.total, 0)::int AS rides
         FROM generate_series(CURRENT_DATE - INTERVAL '13 days', CURRENT_DATE, INTERVAL '1 day') day
         LEFT JOIN (
           SELECT DATE_TRUNC('day', created_at) AS created_day, COUNT(*) AS total
             FROM rides
            WHERE created_at >= CURRENT_DATE - INTERVAL '13 days'
            GROUP BY created_day
         ) counts ON counts.created_day = day
        ORDER BY day`
    )
  ]);

  return {
    totalRides: rideTotals.rows[0].total,
    activeRides: rideTotals.rows[0].active,
    completedRides: rideTotals.rows[0].completed,
    cancelledRides: rideTotals.rows[0].cancelled,
    activeDrivers: activeDrivers.rows[0].total,
    revenueEstimateCents: revenue.rows[0].cents,
    dailyRides: dailyRides.rows
  };
}

module.exports = { getDashboard };
