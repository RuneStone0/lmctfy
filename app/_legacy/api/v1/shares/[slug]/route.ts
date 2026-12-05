import { NextResponse } from "next/server";
import { apiError } from "@/src/lib/schemas";
import { isSlug } from "@/src/lib/slug";
import { getDb } from "@/src/server/db";
import { getShare } from "@/src/server/shares";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  if (!isSlug(slug)) return NextResponse.json(apiError("not_found", "No such link"), { status: 404 });

  const share = getShare(getDb(), slug);
  if (!share) return NextResponse.json(apiError("not_found", "No such link"), { status: 404 });

  return NextResponse.json({ share }, { headers: { "cache-control": "public, max-age=60" } });
}
