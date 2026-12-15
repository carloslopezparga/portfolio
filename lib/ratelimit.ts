import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { dailyCap, memoryLimiter, PER_IP, type Verdict } from "@/lib/agent/limits";

/**
 * Limits for /api/chat:
 * - per IP: 12 questions in 10 minutes and 60 a day;
 * - for everyone: AGENT_DAILY_CAP questions per UTC day (300 if unset).
 *
 * They are always kept in memory (lib/agent/limits.ts), which is per instance:
 * the only limits without Upstash, and the backstop if Redis fails. With
 * Upstash credentials (UPSTASH_REDIS_REST_* or the KV_REST_API_* names
 * Vercel's integration sets) they are also counted in Redis, shared by every
 * instance. A question refused for its IP does not use up the global cap.
 */
const cap = dailyCap();
const memory = memoryLimiter(cap);

let upstash: { burst: Ratelimit; daily: Ratelimit; all: Ratelimit } | null | undefined;

function get() {
  if (upstash !== undefined) return upstash;
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) return (upstash = null);
  const redis = new Redis({ url, token });
  upstash = {
    burst: new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(PER_IP.burst.limit, "10 m"), prefix: "rl:chat:burst" }),
    daily: new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(PER_IP.daily.limit, "1 d"), prefix: "rl:chat:day" }),
    // a fixed window of a day starts at UTC midnight, like the in-memory count
    all: new Ratelimit({ redis, limiter: Ratelimit.fixedWindow(cap, "1 d"), prefix: "rl:chat:all" }),
  };
  return upstash;
}

export async function checkRateLimit(ip: string): Promise<Verdict> {
  const local = memory.take(ip);
  if (!local.ok) return local;
  const l = get();
  if (!l) return local;
  try {
    const [a, b] = await Promise.all([l.burst.limit(ip), l.daily.limit(ip)]);
    if (!a.success || !b.success) return { ok: false, reason: "rate", reset: Math.max(a.reset, b.reset) };
    const all = await l.all.limit("all");
    if (!all.success) return { ok: false, reason: "cap", reset: all.reset };
    return { ok: true };
  } catch {
    // Redis down: the in-memory limits, already counted above, still hold.
    return local;
  }
}
