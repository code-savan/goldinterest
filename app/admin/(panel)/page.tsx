import Link from "next/link";
import { dbReady } from "@/db";
import { adminConfigured } from "@/lib/admin-auth";
import { adminProductCount, getProducts, getStoredProducts, orderStats } from "@/lib/store";
import { listWords, readyButHidden } from "@/lib/collection-status";
import { dealRunning, getSiteContent } from "@/lib/site-content";
import { onSale } from "@/lib/pricing";
import { promos } from "@/db/schema";
import { Card, PageTitle } from "@/components/admin/ui";
import { SeedButton } from "@/components/admin/seed-button";
import { SyncButton } from "@/components/admin/sync-button";

export default async function AdminDashboard() {
  const [stats, productCount, products, content, promoCount] = await Promise.all([
    orderStats(),
    adminProductCount(),
    getProducts(),
    getSiteContent(),
    (async () => {
      if (!dbReady) return 0;
      try {
        const { db } = await import("@/db");
        const rows = await db!.select().from(promos);
        return rows.filter((r) => r.active && (!r.expiresAt || r.expiresAt.getTime() > Date.now()) && (r.usageLimit == null || r.usedCount < r.usageLimit)).length;
      } catch {
        return 0;
      }
    })(),
  ]);

  const { deal } = content;
  const dealOn = deal.on && dealRunning(deal) && deal.productIds.some((id) => products.some((p) => p.id === id));
  const live = new Set(products.map((p) => p.id));
  const waiting = readyButHidden((await getStoredProducts(false)).map((p) => ({ ...p, active: live.has(p.id) })));
  const n = stats.byStatus;
  const todo = [
    n.paid && { href: "/admin/orders?view=new", text: `${n.paid} new ${n.paid === 1 ? "order" : "orders"} to prepare` },
    n.preparing && { href: "/admin/orders?view=preparing", text: `${n.preparing} ${n.preparing === 1 ? "order" : "orders"} to ship` },
    waiting.length > 0 && { href: "/admin/collections", text: `${listWords(waiting)} ${waiting.length === 1 ? "is" : "are"} not in the shop: all the products are hidden` },
    deal.on && !dealOn && { href: "/admin/deals", text: "Your special deal is switched on but has ended or has no product" },
    !content.socials.links.some((l) => l.active && l.url) && { href: "/admin/words", text: "Add your social links so shoppers can follow you" },
  ].filter((t) => !!t);
  const quick = [
    { href: "/admin/products", label: "Add or edit products" },
    { href: "/admin/collections", label: "Show or edit a collection" },
    { href: "/admin/homepage", label: "Change the homepage" },
    { href: "/admin/deals", label: dealOn ? "Edit the special deal" : "Start a special deal" },
    { href: "/admin/discounts", label: "Make a discount code" },
    { href: "/admin/words", label: "Edit words and pages" },
  ];

  return (
    <div>
      <PageTitle title="Dashboard" sub="How your shop is doing." />

      {!dbReady && (
        <Card className="p-6 mb-6 border-[#C9A96E]">
          <div className="text-[13px] font-medium text-[#8C6A2F]">Setup needed</div>
          <p className="text-[13px] leading-6 text-[#6E6E73] mt-2 max-w-[560px]">
            The database is not connected yet. In the Vercel dashboard, open Storage, create a Postgres database, then run
            the statements in <span className="font-medium text-black">db/migrate.sql</span> in the database query tab. The
            storefront keeps running on the built in catalog until then.
          </p>
        </Card>
      )}

      {!adminConfigured() && (
        <Card className="p-6 mb-6 border-[#C9A96E]">
          <div className="text-[13px] font-medium text-[#8C6A2F]">Login not set</div>
          <p className="text-[13px] leading-6 text-[#6E6E73] mt-2">
            Add ADMIN_PASSWORD to the environment so this area stays private.
          </p>
        </Card>
      )}

      {dbReady && productCount === 0 && (
        <Card className="p-6 mb-6">
          <div className="text-[13px] font-medium">Catalog is empty</div>
          <p className="text-[13px] text-[#6E6E73] mt-2 mb-4">Bring in the current products to start managing them here.</p>
          <SeedButton />
        </Card>
      )}

      <div className="grid lg:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div data-tour="todo">
          <Card className="p-5 h-full">
            <h2 className="text-[16px] font-semibold">Needs you</h2>
            {todo.length === 0 && <p className="mt-2 text-[14px] text-[#6E6E73]">Nothing right now. You are up to date.</p>}
            <ul className="mt-1 divide-y divide-black/[0.06]">
              {todo.map((t) => <li key={t.href}><Link href={t.href} className="flex items-center justify-between gap-3 min-h-[52px] py-2 text-[14px] leading-5 hover:underline underline-offset-4">{t.text}<span aria-hidden="true">→</span></Link></li>)}
            </ul>
          </Card>
        </div>
        <div data-tour="quick">
          <Card className="p-5 h-full">
            <h2 className="text-[16px] font-semibold">Common jobs</h2>
            <div className="mt-3 flex flex-wrap gap-2">{quick.map((q) => <Link key={q.href} href={q.href} className="min-h-11 px-4 inline-flex items-center rounded-xl border border-black/15 bg-white text-[14px] font-medium hover:border-[#131315]">{q.label}</Link>)}</div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: "Revenue", value: `$${stats.revenue.toFixed(2)}` },
          { label: "Paid orders", value: String((n.paid ?? 0) + (n.preparing ?? 0) + (n.shipped ?? 0) + (n.delivered ?? 0)) },
          { label: "On sale now", value: String(products.filter(onSale).length) },
          { label: "Codes in use", value: String(promoCount) },
        ].map((s) => (
          <Card key={s.label} className="p-4 sm:p-5">
            <div className="text-[13px] text-[#8A8A90]">{s.label}</div>
            <div className="font-head text-[24px] sm:text-[28px] leading-none mt-2 truncate">{s.value}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
        <Card className="p-5">
          <div className="text-[13px] font-medium">Orders by status</div>
          <div className="mt-3 space-y-2">
            {Object.keys(stats.byStatus).length === 0 && <div className="text-[13px] text-[#8A8A90]">No orders yet.</div>}
            {Object.entries(stats.byStatus).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between text-[13px]">
                <span className="capitalize">{k}</span>
                <span className="font-medium">{v}</span>
              </div>
            ))}
          </div>
          <Link href="/admin/orders" className="inline-block mt-4 text-[13px] underline underline-offset-4">
            Manage orders
          </Link>
        </Card>
        <Card className="p-5">
          <div className="text-[13px] font-medium">Recent orders</div>
          <div className="mt-3 space-y-3">
            {stats.recent.length === 0 && <div className="text-[13px] text-[#8A8A90]">Nothing here yet.</div>}
            {stats.recent.map((o) => (
              <div key={o.id} className="flex items-center justify-between gap-3 text-[13px]">
                <div className="min-w-0">
                  <div className="font-medium truncate">{o.email}</div>
                  <div className="text-[11px] text-[#8A8A90]">{o.id.slice(0, 8)} · {o.status}</div>
                </div>
                <div className="font-medium shrink-0">${Number(o.total).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="mt-6"><SyncButton /></div>
    </div>
  );
}
