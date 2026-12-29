import { NextResponse } from "next/server";
import { limit } from "@/lib/rate-limit";
import { getOrder } from "@/lib/store";

const NOT_FOUND = "We could not find an order with that number and email. Check both and try again.";

/** Order status for a shopper who knows both the order number and its email. */
export async function POST(req: Request) {
  const blocked = limit(req, "order-lookup", { limit: 10, windowMs: 10 * 60_000 });
  if (blocked) return blocked;
  const body = (await req.json().catch(() => null)) as { id?: unknown; email?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id.trim().slice(0, 100) : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase().slice(0, 200) : "";
  if (!id || !email) return NextResponse.json({ error: "Enter your order number and email." }, { status: 400 });
  const order = await getOrder(id);
  if (!order || order.email.trim().toLowerCase() !== email) return NextResponse.json({ error: NOT_FOUND }, { status: 404 });
  return NextResponse.json({ status: order.status, total: Number(order.total), placed: order.createdAt });
}
