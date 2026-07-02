export function getBackoffDelayMs(attempt: number, baseDelayMs = 1500, maxDelayMs = 15000): number {
  const safeAttempt = Math.max(0, attempt);
  return Math.min(maxDelayMs, baseDelayMs * 2 ** safeAttempt);
}
