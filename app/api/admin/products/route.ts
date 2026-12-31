import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { products } from "@/db/schema";
import { InputError, readCategory, readPrices, saveMerch, slugify } from "@/lib/product-input";
import { getStoredMerch, requireDb, storedCollections } from "@/lib/store";

function fail(e: unknown) {
  if (e instanceof InputError) return NextResponse.json({ error: e.message }, { status: 400 });
  if (/duplicate key|unique/i.test(`${e} ${(e as { cause?: unknown })?.cause ?? ""}`))
    return NextResponse.json({ error: "Another product already uses that name or link. Change it slightly." }, { status: 409 });
  return NextResponse.json({ error: String(e) }, { status: 500 });
}

export async function GET() {
  try {
    const db = requireDb();
    const [rows, merch] = await Promise.all([db.select().from(products).orderBy(products.createdAt), getStoredMerch()]);
    return NextResponse.json({
      products: rows.map((r) => ({ ...r, collections: storedCollections(r.id, merch), garment: merch.get(r.id)?.garment ?? null })),
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 503 });
  }
}

export async function POST(req: Request) {
  try {
    const db = requireDb();
    const b = await req.json();
    if (!b.name || b.price == null) return NextResponse.json({ error: "Name and price are required." }, { status: 400 });
    const id = b.id || `p-${Date.now().toString(36)}`;
    const prices = readPrices(b);
    // Always store URL-safe slugs — raw user input ("Nightcrawlers only")
    // breaks product URLs, lookups and the sitemap.
    const slug = slugify(String(b.slug || `${slugify(b.name)}-${id.slice(-4)}`));
    const row = {
      id,
      slug,
      name: String(b.name),
      category: readCategory(b.category || "hoodies"),
      price: prices.price!,
      oldPrice: prices.oldPrice ?? null,
      // Ratings only ever come from customers, so a new piece starts with none.
      rating: Number(b.rating ?? 0),
      reviews: Number(b.reviews ?? 0),
      colors: Array.isArray(b.colors) ? b.colors : [],
      sizes: Array.isArray(b.sizes) && b.sizes.length ? b.sizes : null,
      description: String(b.description || ""),
      details: Array.isArray(b.details) ? b.details : [],
      images: Array.isArray(b.images) ? b.images : [],
      badge: b.badge || null,
      // Products added by the store agent stay hidden until approved in admin.
      active: req.headers.get("x-store-agent") === "1" ? false : b.active !== false,
    };
    await db.insert(products).values(row);
    await saveMerch(id, b);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, id });
  } catch (e) {
    return fail(e);
  }
}

/** Updates only the fields that were sent. */
export async function PUT(req: Request) {
  try {
    const db = requireDb();
    const b = await req.json();
    if (!b.id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
    await db
      .update(products)
      .set({
        name: b.name,
        slug: b.slug ? slugify(String(b.slug)) : undefined,
        category: b.category != null ? readCategory(b.category) : undefined,
        ...readPrices(b),
        rating: b.rating != null ? Number(b.rating) : undefined,
        reviews: b.reviews != null ? Number(b.reviews) : undefined,
        colors: b.colors,
        sizes: "sizes" in b ? (b.sizes?.length ? b.sizes : null) : undefined,
        description: b.description,
        details: b.details,
        images: b.images,
        badge: "badge" in b ? b.badge || null : undefined,
        active: b.active,
        updatedAt: new Date(),
      })
      .where(eq(products.id, b.id));
    await saveMerch(b.id, b);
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
    await db.delete(products).where(eq(products.id, id));
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
