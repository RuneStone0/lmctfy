import type { DatabaseSync } from "node:sqlite";
import type { CreateShareInput, Share } from "../lib/schemas";
import { ProviderIdSchema, ModeSchema } from "../lib/schemas";
import { newSlug } from "../lib/slug";

type Row = {
  slug: string;
  question: string;
  provider: string;
  mode: string;
  answer: string | null;
  answered_by: string | null;
  signature: string | null;
  created_at: string;
  views: number;
};

export type StoredAnswer = {
  answer: string | null;
  answeredBy: string | null;
  answerMs: number | null;
};

export type CreateOptions = {
  slug?: string;
  now?: Date;
};

function toShare(row: Row): Share {
  return {
    slug: row.slug,
    question: row.question,
    provider: ProviderIdSchema.parse(row.provider),
    mode: ModeSchema.parse(row.mode),
    answer: row.answer,
    answeredBy: row.answered_by,
    signature: row.signature,
    createdAt: row.created_at,
    views: row.views,
  };
}

const INSERT = `INSERT INTO shares
  (slug, question, provider, mode, answer, answered_by, answer_ms, signature, created_at, views)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`;

/**
 * Inserts a share. Slug is generated unless one is supplied; collisions retry
 * a handful of times before giving up, which at 7 chars out of 31 is noise.
 */
export function createShare(
  db: DatabaseSync,
  input: CreateShareInput,
  stored: StoredAnswer = { answer: null, answeredBy: null, answerMs: null },
  opts: CreateOptions = {},
): Share {
  const createdAt = (opts.now ?? new Date()).toISOString();
  const maxAttempts = opts.slug ? 1 : 5;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const slug = opts.slug ?? newSlug();
    try {
      db.prepare(INSERT).run(
        slug,
        input.question,
        input.provider,
        input.mode,
        stored.answer,
        stored.answeredBy,
        stored.answerMs,
        input.signature ?? null,
        createdAt,
      );
      return {
        slug,
        question: input.question,
        provider: input.provider,
        mode: input.mode,
        answer: stored.answer,
        answeredBy: stored.answeredBy,
        signature: input.signature ?? null,
        createdAt,
        views: 0,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (!/UNIQUE|PRIMARY KEY/i.test(message) || attempt === maxAttempts - 1) throw err;
    }
  }
  throw new Error("unreachable");
}

export function getShare(db: DatabaseSync, slug: string): Share | null {
  const row = db
    .prepare("SELECT slug, question, provider, mode, answer, answered_by, signature, created_at, views FROM shares WHERE slug = ?")
    .get(slug) as Row | undefined;
  return row ? toShare(row) : null;
}

export function recordView(db: DatabaseSync, slug: string): number {
  db.prepare("UPDATE shares SET views = views + 1 WHERE slug = ?").run(slug);
  const row = db.prepare("SELECT views FROM shares WHERE slug = ?").get(slug) as { views: number } | undefined;
  return row?.views ?? 0;
}

export function countLiveSince(db: DatabaseSync, sinceIso: string): number {
  const row = db
    .prepare("SELECT COUNT(*) AS n FROM shares WHERE mode = 'live' AND created_at >= ?")
    .get(sinceIso) as { n: number } | undefined;
  return row?.n ?? 0;
}

export function publicUrl(origin: string, slug: string): string {
  return `${origin.replace(/\/+$/, "")}/t/?d=${slug}`;
}

export function startOfUtcDay(now: Date): string {
  const d = new Date(now);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}
