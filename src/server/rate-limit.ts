export type LimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

export type Limiter = {
  take: (key: string) => LimitResult;
  reset: () => void;
  size: () => number;
};

type Options = {
  limit: number;
  windowMs: number;
  now?: () => number;
  /** stop the map growing without bound under an attack */
  maxKeys?: number;
};

/**
 * Sliding-window limiter held in process memory. One container, one process, so
 * no shared store is needed; a restart forgiving a few requests is acceptable.
 */
export function createLimiter({ limit, windowMs, now = () => Date.now(), maxKeys = 20_000 }: Options): Limiter {
  const hits = new Map<string, number[]>();

  function prune(t: number) {
    for (const [key, times] of hits) {
      const live = times.filter((x) => t - x < windowMs);
      if (live.length === 0) hits.delete(key);
      else if (live.length !== times.length) hits.set(key, live);
    }
  }

  return {
    take(key: string): LimitResult {
      const t = now();
      if (hits.size > maxKeys) prune(t);
      const times = (hits.get(key) ?? []).filter((x) => t - x < windowMs);
      if (times.length >= limit) {
        const oldest = times[0];
        const retry = Math.max(1, Math.ceil((windowMs - (t - oldest)) / 1000));
        hits.set(key, times);
        return { ok: false, remaining: 0, retryAfterSeconds: retry };
      }
      times.push(t);
      hits.set(key, times);
      return { ok: true, remaining: limit - times.length, retryAfterSeconds: 0 };
    },
    reset() {
      hits.clear();
    },
    size() {
      return hits.size;
    },
  };
}

const HOUR = 60 * 60 * 1000;

/** Demo links are cheap, live links cost a model call, viewers cost nothing. */
export const limits = {
  create: createLimiter({ limit: 30, windowMs: HOUR }),
  live: createLimiter({ limit: 6, windowMs: HOUR }),
};

export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? "local";
}
