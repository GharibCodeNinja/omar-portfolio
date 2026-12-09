/**
 * Cost protection for the public chat endpoint: per-visitor limits plus a global daily ceiling.
 * - Upstash Redis (REST) if UPSTASH_REDIS_REST_URL/TOKEN are set: shared across all
 *   serverless instances (recommended on Vercel).
 * - Otherwise in-memory: best effort only (each instance has its own map).
 */
const PER_IP_PER_MINUTE = 6;
const PER_IP_PER_DAY = 30;
const GLOBAL_PER_DAY = Number(process.env.CHAT_DAILY_CAP) || 300;

const mem = new Map<string, { count: number; resetAt: number }>();

function memHit(key: string, windowSec: number): number {
  const now = Date.now();
  if (mem.size > 5000) for (const [k, v] of mem) if (v.resetAt <= now) mem.delete(k);
  const e = mem.get(key);
  if (!e || e.resetAt <= now) {
    mem.set(key, { count: 1, resetAt: now + windowSec * 1000 });
    return 1;
  }
  e.count += 1;
  return e.count;
}

async function hit(key: string, windowSec: number): Promise<number> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const res = await fetch(`${url}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, String(windowSec), "NX"],
        ]),
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        const out = (await res.json()) as { result?: number }[];
        if (typeof out?.[0]?.result === "number") return out[0].result;
      }
    } catch {
      /* fall through to in-memory */
    }
  }
  return memHit(key, windowSec);
}

type LimitResult = { ok: true } | { ok: false; message: string; retryAfter: number };

export async function checkLimits(ip: string): Promise<LimitResult> {
  const day = new Date().toISOString().slice(0, 10);
  const minute = Math.floor(Date.now() / 60000);

  // Order matters: the cheapest/most abusive-sensitive checks first.
  if ((await hit(`chat:ip:${ip}:m:${minute}`, 70)) > PER_IP_PER_MINUTE)
    return { ok: false, message: "You're sending messages too quickly. Please wait a minute and try again.", retryAfter: 60 };
  if ((await hit(`chat:ip:${ip}:d:${day}`, 86400)) > PER_IP_PER_DAY)
    return { ok: false, message: "Daily question limit reached for this visitor. Please email Omar directly or come back tomorrow.", retryAfter: 3600 };
  if ((await hit(`chat:global:${day}`, 86400)) > GLOBAL_PER_DAY)
    return { ok: false, message: "Ask Omar is resting for today (daily budget reached). Please email Omar instead.", retryAfter: 3600 };
  return { ok: true };
}

