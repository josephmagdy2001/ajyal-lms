/**
 * Calculate student excellence percentage (0% - 100%) based on earned points.
 * Scale matches Top Students leaderboard:
 * - 0 pts => 0%
 * - 500 pts => 60%
 * - 2,000 pts => 85%
 * - 4,500 pts => 98%
 * - 4,590 pts => 98.2%, 4,820 pts => 98.5%, 5,450 pts => 99.6%
 * - 5,700+ pts => 100%
 */
export function calculateExcellenceRate(points = 0) {
  const pts = Number(points) || 0;
  if (pts <= 0) return 0;
  if (pts <= 500) return Number(((pts / 500) * 60).toFixed(1));
  if (pts <= 2000) return Number((60 + ((pts - 500) / 1500) * 25).toFixed(1));
  if (pts <= 4500) return Number((85 + ((pts - 2000) / 2500) * 13).toFixed(1));
  if (pts < 5700) return Number((98 + ((pts - 4500) / 1200) * 2).toFixed(1));
  return 100;
}
