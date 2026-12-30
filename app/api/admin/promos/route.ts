import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { promos } from "@/db/schema";
import { requireDb } from "@/lib/store";
import { randomUUID } from "crypto";

class Bad extends Error {}

/** Checks a code the way a shop owner would expect, and says what is wrong in plain words. */
function read(b: Record<string, unknown>) {
  const code = String(b.code || "").trim().toUpperCase().replace(/\s+/g, "");
  if (!/^[A-Z0-9_-]{3,24}$/.test(code)) throw new Bad("Use 3 to 24 letters or numbers for the code, with no spaces.");
  const kind = b.kind === "fixed" ? "fixed" : "percent";
  const value = Number(b.value);
  if (!Number.isFinite(value) || value <= 0) throw new Bad("Enter how much the code takes off.");
  if (kind === "percent" && value > 100) throw new Bad("A percentage can't be more than 100.");
  const usageLimit = b.usageLimit ? Math.floor(Number(b.usageLimit)) : null;
  if (usageLimit != null && !(usageLimit > 0)) throw new Bad("The number of uses must be 1 or more.");
  // A plain date means the code works until the end of that day.
  const raw = b.expiresAt ? String(b.expiresAt) : "";
  const expiresAt = raw ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T23:59:59Z` : raw) : null;
  if (expiresAt && Number.isNaN(expiresAt.getTime())) throw new Bad("That end date isn't valid.");
  return { code, kind, value, usageLimit, expiresAt };
}

function fail(e: unknown) {
  if (e instanceof Bad) return NextResponse.json({ error: e.message }, { status: 400 });
  if (/duplicate key|unique/i.test(`${e} ${(e as { cause?: unknown })?.cause ?? ""}`)) return NextResponse.json({ error: "You already have a code with that name." }, { status: 409 });
  return NextResponse.json({ error: String(e) }, { status: 500 });
}

export async function GET() {
  try {
    const db = requireDb();
    const rows = await db.select().from(promos).orderBy(promos.createdAt);
    return NextResponse.json({ promos: rows });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 503 });
  }
}

export async function POST(req: Request) {
  try {
    const db = requireDb();
    const b = await req.json();
    const row = { id: randomUUID(), ...read(b), active: b.active !== false };
    await db.insert(promos).values(row);
    return NextResponse.json({ ok: true, id: row.id });
  } catch (e) {
    return fail(e);
  }
}

export async function PUT(req: Request) {
  try {
    const db = requireDb();
    const b = await req.json();
    if (!b.id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
    await db.update(promos).set({ ...read(b), active: Boolean(b.active) }).where(eq(promos.id, b.id));
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

export async function DELETE(req: Request) {
  try {
    const db = requireDb();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
    await db.delete(promos).where(eq(promos.id, id));
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
