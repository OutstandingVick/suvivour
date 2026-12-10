const hour = 3_600_000;
const milestones = [24, 6, 1, 0];

export function tokenRefreshDue(
  firstSeen: number,
  now: number,
  latestAttempt: number | undefined,
  latestNonEmpty: number | undefined,
): boolean {
  const milestone = milestones.find((hours) => now >= firstSeen + hours * hour);
  if (milestone === undefined) return false;
  const dueAt = firstSeen + milestone * hour;
  if (latestNonEmpty !== undefined && latestNonEmpty >= dueAt) return false;
  // An empty response can be retried after an hour, or at the next milestone if sooner.
  return latestAttempt === undefined || latestAttempt < dueAt || now - latestAttempt >= hour;
}
