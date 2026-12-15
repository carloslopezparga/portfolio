/**
 * The agent's request limits, and the in-memory copy of them that works
 * without Upstash (or while Redis is down). Pure: no server-only import, so
 * scripts/check-agent.mjs can test it.
 *
 * In memory means per instance: every serverless instance keeps its own
 * counts, and they start at zero when it starts. It is a backstop, not an
 * exact limit; with Upstash the counts are shared by every instance.
 */

/** Per IP: 12 questions in 10 minutes and 60 a day. */
export const PER_IP = {
  burst: { limit: 12, ms: 10 * 60_000 },
  daily: { limit: 60, ms: 24 * 60 * 60_000 },
} as const;

export const DEFAULT_DAILY_CAP = 300;

/** Questions the agent answers per UTC day, across every visitor: AGENT_DAILY_CAP, or 300. */
export function dailyCap(raw: string | undefined = process.env.AGENT_DAILY_CAP): number {
  const n = Number(raw?.trim());
  return raw?.trim() && Number.isInteger(n) && n > 0 ? n : DEFAULT_DAILY_CAP;
}

/** Milliseconds until the next UTC midnight, when the daily cap starts again. */
export const untilTomorrow = (now: number) => 86_400_000 - (now % 86_400_000);

export type Verdict = { ok: true } | { ok: false; reason: "rate" | "cap"; reset: number };

export interface MemoryLimiter {
  /** Counts one question from this IP, if the limits allow it. */
  take(ip: string, now?: number): Verdict;
}

/**
 * Per IP, the times of its questions in the last 24 h (at most 60 of them);
 * for everyone, a count for the current UTC day. A question refused for its
 * IP does not use up the global cap. At most `maxIps` addresses are kept: the
 * least recently seen go first.
 */
export function memoryLimiter(cap: number, maxIps = 5000): MemoryLimiter {
  const seen = new Map<string, number[]>();
  let day = -1;
  let count = 0;

  return {
    take(ip, now = Date.now()) {
      const times = (seen.get(ip) ?? []).filter((t) => now - t < PER_IP.daily.ms);
      const recent = times.filter((t) => now - t < PER_IP.burst.ms);
      if (recent.length >= PER_IP.burst.limit) return { ok: false, reason: "rate", reset: recent[0] + PER_IP.burst.ms };
      if (times.length >= PER_IP.daily.limit) return { ok: false, reason: "rate", reset: times[0] + PER_IP.daily.ms };

      const today = Math.floor(now / 86_400_000);
      if (today !== day) {
        day = today;
        count = 0;
      }
      if (count >= cap) return { ok: false, reason: "cap", reset: now + untilTomorrow(now) };
      count++;

      times.push(now);
      seen.delete(ip); // re-inserted last: the Map's order is least recently seen first
      seen.set(ip, times);
      while (seen.size > maxIps) seen.delete(seen.keys().next().value!);
      return { ok: true };
    },
  };
}
