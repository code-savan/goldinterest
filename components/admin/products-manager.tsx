"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { products } from "@/db/schema";
import { Card, Field, GhostButton, Group, PageTitle, PrimaryButton, chipCls, inputCls } from "@/components/admin/ui";
import { PreparedPieces } from "@/components/admin/prepared-pieces";
import { COLLECTIONS, EDITS, FASHION, INTERESTS } from "@/lib/collections";
import { OWNER_COLLECTIONS } from "@/lib/collection-status";
import { GARMENTS, type GarmentKey } from "@/lib/garments";
import { lessPercent, percentOff } from "@/lib/pricing";
import { categoryLabels, type Category, type Product } from "@/lib/products";
import { ColorField } from "@/components/admin/color-field";
import { CALM_EASE } from "../page-transition";

export type Row = typeof products.$inferSelect & { collections?: string[]; garment?: string | null };

const CATEGORIES: Category[] = ["tee-shirts", "hoodies", "sweatshirts", "tank-tops", "tote-bags", "wallpaper-packs", "printable-posters", "frame-wall-art"];
const typeName = (c: string) => categoryLabels[c as Category] ?? c;
const isFashion = (c: string) => FASHION.includes(c as Category);
const usd = (n: number) => `$${n.toFixed(2)}`;

type View = "all" | "visible" | "hidden" | "sale";
const VIEWS: [View, string][] = [["all", "Everything"], ["visible", "In the shop"], ["hidden", "Hidden"], ["sale", "On sale"]];
const reduced = (r: Row) => percentOff({ price: Number(r.price), oldPrice: r.oldPrice == null ? null : Number(r.oldPrice) });
const inView = (r: Row, v: View) =>
  v === "all" || (v === "visible" ? r.active : v === "hidden" ? !r.active : reduced(r) > 0);

const SIZE_GROUPS = [
  { label: "Apparel", sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"] },
  { label: "Bags", sizes: ["One size"] },
  { label: "Posters", sizes: ["A3", "A2", "A1"] },
  { label: "Frames", sizes: ["30×40", "40×50", "50×70", "70×100"] },
];

const SIZE_ORDER = SIZE_GROUPS.flatMap((g) => g.sizes);

function sortSizes(list: string[]): string[] {
  const rank = (s: string) => {
    const i = SIZE_ORDER.indexOf(s);
    return i === -1 ? SIZE_ORDER.length : i;
  };
  return [...new Set(list)].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

type Draft = {
  id?: string;
  name: string;
  slug: string;
  category: string;
  /** Normal price, before any discount. */
  price: string;
  /** Discount in percent and the price it gives. Blank when not reduced. */
  off: string;
  sale: string;
  collections: string[];
  garment: string;
  rating: string;
  reviews: string;
  badge: string;
  active: boolean;
  colors: { name: string; hex: string; image?: string; sizes?: string[] }[];
  sizes: string[];
  description: string;
  details: string;
  images: string[];
};

const emptyDraft: Draft = {
  name: "",
  slug: "",
  category: "tee-shirts",
  price: "",
  off: "",
  sale: "",
  collections: [],
  garment: "",
  rating: "0",
  reviews: "0",
  badge: "",
  active: true,
  colors: [],
  sizes: [],
  description: "",
  details: "",
  images: [],
};

function toDraft(r: Row): Draft {
  const off = reduced(r);
  return {
    id: r.id,
    name: r.name,
    slug: r.slug,
    category: r.category,
    price: String(off ? r.oldPrice : r.price),
    off: off ? String(off) : "",
    sale: off ? String(r.price) : "",
    collections: r.collections ?? [],
    garment: r.garment ?? "",
    rating: String(r.rating ?? 0),
    reviews: String(r.reviews ?? 0),
    badge: r.badge || "",
    active: r.active,
    colors: ((r.colors as { name: string; hex: string; image?: string; sizes?: string[] }[]) ?? []).map((c) => ({
      name: c.name,
      hex: c.hex,
      ...(c.image ? { image: c.image } : {}),
      ...(c.sizes?.length ? { sizes: c.sizes } : {}),
    })),
    sizes: sortSizes((r.sizes as string[] | null) ?? []),
    description: r.description ?? "",
    details: ((r.details as string[]) ?? []).join("\n"),
    images: (r.images as string[]) ?? [],
  };
}

export function ProductsManager({ initial, prepared, within = "", startNew }: { initial: Row[]; prepared: Product[]; within?: string; startNew?: string }) {
  const [list, setList] = useState<Row[]>(initial);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [view, setView] = useState<View>("all");
  const [group, setGroup] = useState(within);
  const [picked, setPicked] = useState<string[]>([]);
  const [pct, setPct] = useState("");
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState<Draft | null>(startNew ? { ...emptyDraft, collections: [startNew, ...(COLLECTIONS[startNew].parent ? [COLLECTIONS[startNew].women ? "women" : "unisex"] : [])] } : null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [pending, setPending] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState("");
  const [urlBroken, setUrlBroken] = useState(false);
  const [customSize, setCustomSize] = useState("");
  const [tagging, setTagging] = useState<number | null>(null);

  useEffect(() => {
    if (!draft) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDraft();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [draft]);

  const filtered = useMemo(
    () =>
      list.filter(
        (p) =>
          (cat === "all" || p.category === cat) &&
          inView(p, view) &&
          (group === "" || p.collections?.includes(group)) &&
          (query === "" || `${p.name} ${p.slug}`.toLowerCase().includes(query.toLowerCase()))
      ),
    [list, query, cat, view, group]
  );

  const refresh = async () => {
    const res = await fetch("/api/admin/products");
    const data = await res.json().catch(() => ({}));
    if (res.ok) setList(data.products);
  };

  const save = async () => {
    if (!draft || !draft.name.trim() || !draft.price) {
      setError("Name and price are required.");
      return;
    }
    if (draft.sale && !(Number(draft.sale) > 0 && Number(draft.sale) < Number(draft.price))) {
      setError("The sale price must be lower than the normal price. Clear the discount to sell at the normal price.");
      return;
    }
    setSaving(true);
    setError("");
    const { off: _off, sale, garment, ...rest } = draft;
    const payload = {
      ...rest,
      price: Number(sale || draft.price),
      oldPrice: sale ? Number(draft.price) : null,
      garment: garment || null,
      collections: isFashion(draft.category) ? draft.collections : [],
      rating: Number(draft.rating) || 0,
      reviews: Number(draft.reviews) || 0,
      colors: draft.colors.filter((c) => c.name.trim() !== ""),
      sizes: sortSizes(draft.sizes),
      details: draft.details.split("\n").map((s) => s.trim()).filter(Boolean),
    };
    const res = await fetch("/api/admin/products", {
      method: draft.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Save failed.");
      return;
    }
    setDraft(null);
    setUrlInput("");
    setUrlBroken(false);
    await refresh();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this product? This cannot be undone. To take it off the shop for now, use Hide instead.")) return;
    const row = list.find((p) => p.id === id);
    await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    // Keep pictures that a copy of this product still uses.
    const inUse = new Set(list.filter((p) => p.id !== id).flatMap((p) => p.images as string[]));
    const imgs = ((row?.images as string[]) ?? []).filter((u) => u.includes("blob.vercel-storage") && !inUse.has(u));
    for (const u of imgs) {
      try {
        await fetch(`/api/admin/upload?url=${encodeURIComponent(u)}`, { method: "DELETE" });
      } catch {}
    }
    await refresh();
  };

  const bulk = async (ids: string[], action: "discount" | "end-sale" | "show" | "hide", percent?: number) => {
    setNote("");
    const res = await fetch("/api/admin/products/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, action, percent }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setNote(data.error || "That didn't save. Try again.");
    const n = `${ids.length} ${ids.length === 1 ? "product" : "products"}`;
    setNote({ discount: `${percent}% off is now on for ${n}.`, "end-sale": `${n} back to the normal price.`, show: `${n} now in the shop.`, hide: `${n} hidden.` }[action]);
    setPicked([]);
    setPct("");
    await refresh();
  };

  const open = (d: Draft) => { setError(""); setPending([]); setUrlBroken(false); setUrlInput(""); setDraft(d); };

  /** A copy to start from, hidden until it is ready. */
  const copy = (row: Row) => open({ ...toDraft(row), id: undefined, slug: "", name: `${row.name} copy`, active: false, rating: "0", reviews: "0" });

  const setNormal = (price: string) => draft && setDraft({ ...draft, price, sale: draft.off && Number(price) > 0 ? String(lessPercent(Number(price), Number(draft.off))) : draft.sale });
  const setOff = (off: string) => draft && setDraft({ ...draft, off, sale: Number(off) > 0 && Number(off) < 100 && Number(draft.price) > 0 ? String(lessPercent(Number(draft.price), Number(off))) : "" });
  const setSale = (sale: string) => draft && setDraft({ ...draft, sale, off: Number(sale) > 0 ? String(percentOff({ price: Number(sale), oldPrice: Number(draft.price) }) || "") : "" });

  const toggleCollection = (slug: string, parent?: string) => {
    if (!draft) return;
    const has = draft.collections.includes(slug);
    const children: readonly string[] = slug === "unisex" ? INTERESTS : slug === "women" ? EDITS : [];
    const next = has ? draft.collections.filter((c) => c !== slug && !children.includes(c)) : [...draft.collections, slug, ...(parent ? [parent] : [])];
    setDraft({ ...draft, collections: [...new Set(next)] });
  };

  const setGarment = (garment: string) => {
    if (!draft) return;
    const made = garment ? GARMENTS[garment as GarmentKey].sizes : [];
    setDraft({ ...draft, garment, sizes: made.length && !draft.sizes.length ? [...made] : draft.sizes });
  };

  const moveImage = (i: number, by: number) => {
    if (!draft) return;
    const images = [...draft.images];
    [images[i], images[i + by]] = [images[i + by], images[i]];
    setDraft({ ...draft, images });
  };

  const upload = async (file: File) => {
    if (!draft) return;
    if (!file.type.startsWith("image/")) {
      setError("That file is not an image. Choose a JPG, PNG or WebP file.");
      return;
    }
    const localUrl = URL.createObjectURL(file);
    setPending((prev) => [...prev, localUrl]);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Upload failed. Paste an image URL instead.");
      setDraft((d) => (d ? { ...d, images: [...d.images, data.url] } : d));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Paste an image URL instead.");
    } finally {
      URL.revokeObjectURL(localUrl);
      setPending((prev) => prev.filter((u) => u !== localUrl));
      setUploading(false);
    }
  };

  const uploadMany = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((f) => upload(f));
  };

  const closeDraft = () => {
    pending.forEach((u) => URL.revokeObjectURL(u));
    setPending([]);
    setDraft(null);
    setTagging(null);
    setUrlInput("");
    setUrlBroken(false);
    setCustomSize("");
  };

  return (
    <div>
      <PageTitle
        title="Products"
        sub={`${list.filter((p) => p.active).length} in the shop, ${list.filter((p) => !p.active).length} hidden.`}
        action={<PrimaryButton data-tour="add-product" onClick={() => open({ ...emptyDraft })}>New product</PrimaryButton>}
      />

      <PreparedPieces initial={prepared} onAdded={refresh} />
      {note && <p role="status" className="mb-4 text-[13px] bg-white border border-black/10 rounded-xl px-4 py-3">{note}</p>}

      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products"
          className={`w-full sm:max-w-[260px] ${inputCls}`}
        />
        <select aria-label="Type" value={cat} onChange={(e) => setCat(e.target.value)} className={`w-full sm:w-auto ${inputCls}`} style={{ maxWidth: 220 }}>
          <option value="all">All types</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{typeName(c)}</option>
          ))}
        </select>
        <select aria-label="Collection" value={group} onChange={(e) => { setGroup(e.target.value); setPicked([]); }} className={`w-full sm:w-auto ${inputCls}`} style={{ maxWidth: 220 }}>
          <option value="">All collections</option>
          {OWNER_COLLECTIONS.map((c) => <option key={c} value={c}>{COLLECTIONS[c].label}</option>)}
        </select>
      </div>
      <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
        {VIEWS.map(([v, label]) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => { setView(v); setPicked([]); }} className={`shrink-0 ${chipCls(view === v)}`}>{label} {list.filter((p) => inView(p, v) && (group === "" || p.collections?.includes(group))).length}</button>
        ))}
      </div>
      {filtered.length > 0 && (
        <button type="button" onClick={() => setPicked(picked.length === filtered.length ? [] : filtered.map((p) => p.id))} className="mb-2 min-h-[44px] text-[13px] underline underline-offset-4">
          {picked.length === filtered.length ? "Clear selection" : `Select all ${filtered.length} to put on sale, show or hide together`}
        </button>
      )}

      <Card>
        <div className="divide-y divide-black/[0.06]">
          {filtered.length === 0 && <div className="p-8 text-center text-[13px] text-[#8A8A90]">No products match.</div>}
          {filtered.map((p) => (
            <div key={p.id} data-tour={p === filtered[0] ? "product-row" : undefined} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <input type="checkbox" aria-label={`Select ${p.name}`} checked={picked.includes(p.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, p.id] : picked.filter((x) => x !== p.id))} className="w-5 h-5 shrink-0 accent-[#131315]" />
                <img src={(p.images as string[])[0] || undefined} alt="" className="w-12 h-14 rounded-lg object-cover bg-black/[0.03] shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-medium truncate">{p.name}</div>
                  <div className="text-[12px] text-[#6E6E73] mt-0.5">
                    {typeName(p.category)} · {usd(Number(p.price))}
                    {reduced(p) > 0 && <> <s>{usd(Number(p.oldPrice))}</s> <span className="text-[#A8483B] font-medium">{reduced(p)}% off</span></>}
                    {" · "}{p.active ? "In the shop" : "Hidden"}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button onClick={() => bulk([p.id], p.active ? "hide" : "show")} className={`flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center text-[13px] px-2 sm:px-4 py-2 rounded-lg border ${p.active ? "border-black/10" : "bg-[#131315] text-white border-[#131315]"}`}>
                  {p.active ? "Hide" : "Show"}
                </button>
                {p.active && <Link href={`/admin/deals?add=${encodeURIComponent(p.id)}`} className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center text-[13px] whitespace-nowrap px-2 sm:px-4 py-2 rounded-lg border border-black/10">Special deal</Link>}
                <button onClick={() => open(toDraft(p))} className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center text-[13px] px-2 sm:px-4 py-2 rounded-lg border border-black/10 underline underline-offset-4">
                  Edit
                </button>
                <button onClick={() => copy(p)} className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center text-[13px] px-2 sm:px-4 py-2 rounded-lg border border-black/10">
                  Copy
                </button>
                <button onClick={() => remove(p.id)} className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center text-[13px] px-2 sm:px-4 py-2 rounded-lg border border-red-200 text-red-700 underline underline-offset-4">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {picked.length > 0 && (
        <div className="sticky bottom-3 z-30 mt-4 bg-[#131315] text-white rounded-2xl p-3 sm:p-4 flex flex-wrap items-center gap-2 shadow-lg">
          <span className="text-[13px] font-medium w-full sm:w-auto sm:mr-2">{picked.length} selected</span>
          <input type="number" inputMode="numeric" min="1" max="90" value={pct} onChange={(e) => setPct(e.target.value)} placeholder="20" aria-label="Discount in percent" className="w-[84px] h-11 rounded-lg bg-white text-[#131315] px-3 text-[16px]" />
          <button disabled={!pct} onClick={() => bulk(picked, "discount", Number(pct))} className="h-11 px-4 rounded-lg bg-white text-[#131315] text-[13px] font-medium disabled:opacity-50">Put on sale at {pct || "…"}% off</button>
          <button onClick={() => bulk(picked, "end-sale")} className="h-11 px-4 rounded-lg border border-white/30 text-[13px]">End sale</button>
          <button onClick={() => bulk(picked, "show")} className="h-11 px-4 rounded-lg border border-white/30 text-[13px]">Show</button>
          <button onClick={() => bulk(picked, "hide")} className="h-11 px-4 rounded-lg border border-white/30 text-[13px]">Hide</button>
          <button onClick={() => setPicked([])} className="h-11 px-3 text-[13px] underline underline-offset-4 sm:ml-auto">Cancel</button>
        </div>
      )}

      <AnimatePresence>
        {draft && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [...CALM_EASE] }}
            className="fixed inset-0 z-[80] bg-[#F3F3F1] overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.4, ease: [...CALM_EASE] }}
              className="min-h-full max-w-[880px] mx-auto px-4 sm:px-8 py-6 sm:py-10"
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <div className="text-[13px] text-[#8C6A2F] font-medium">{draft.id ? "Editing" : "New product"}</div>
                  <div className="font-head text-[28px] sm:text-[32px] leading-none font-light mt-1.5">
                    {draft.id ? draft.name || "Edit product" : "New product"}
                  </div>
                </div>
                <button
                  onClick={closeDraft}
                  className="shrink-0 h-11 px-5 rounded-xl border border-black/10 bg-white text-[13px] hover:border-[#131315] transition-colors"
                >
                  Close ✕
                </button>
              </div>
              <div className="bg-white border border-black/[0.07] rounded-2xl shadow-[0_1px_2px_rgba(19,19,21,0.05)] p-5 sm:p-8 space-y-5">
              {error && <div className="text-[12px] text-red-700 bg-red-50 border border-red-200 px-3 py-2">{error}</div>}

              <Field label="Name">
                <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={inputCls} />
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Web link ending">
                  <input value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} className={inputCls} placeholder="Made for you if empty" />
                </Field>
                <Field label="Type of product">
                  <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className={inputCls}>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{typeName(c)}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <Group label="Price and discount" hint="Type a discount and the sale price works itself out. Leave it blank to sell at the normal price.">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                  <Field label="Normal price (USD)">
                    <input type="number" inputMode="decimal" step="0.01" min="0" value={draft.price} onChange={(e) => setNormal(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Discount %">
                    <input type="number" inputMode="numeric" min="0" max="99" value={draft.off} onChange={(e) => setOff(e.target.value)} className={inputCls} placeholder="None" />
                  </Field>
                  <Field label="Sale price (USD)">
                    <input type="number" inputMode="decimal" step="0.01" min="0" value={draft.sale} onChange={(e) => setSale(e.target.value)} className={inputCls} placeholder="None" />
                  </Field>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {["10", "20", "30", "50"].map((n) => <button key={n} type="button" onClick={() => setOff(n)} className={chipCls(draft.off === n)}>{n}% off</button>)}
                  <button type="button" onClick={() => setOff("")} className={chipCls(!draft.off && !draft.sale)}>No discount</button>
                </div>
                {Number(draft.price) > 0 && (
                  <p className="mt-3 text-[14px]" aria-live="polite">
                    Shoppers see: {Number(draft.sale) > 0 ? <><strong className="text-[#A8483B]">{usd(Number(draft.sale))}</strong> <s className="text-[#6E6E73]">{usd(Number(draft.price))}</s> <span className="text-[#A8483B]">−{draft.off}%</span></> : <strong>{usd(Number(draft.price))}</strong>}
                  </p>
                )}
              </Group>
              {isFashion(draft.category) && (
                <Group label="Where it shows" hint="Pick every collection this piece belongs to. It also shows in New Arrivals, and in Sale when it has a discount.">
                  <div className="flex flex-wrap gap-2">
                    <button type="button" aria-pressed={draft.collections.includes("unisex")} onClick={() => toggleCollection("unisex")} className={chipCls(draft.collections.includes("unisex"))}>Unisex</button>
                    {(["anime", "gaming", "animals", "concept-art"] as const).map((c) => <button key={c} type="button" aria-pressed={draft.collections.includes(c)} onClick={() => toggleCollection(c, "unisex")} className={chipCls(draft.collections.includes(c))}>{COLLECTIONS[c].label}</button>)}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <button type="button" aria-pressed={draft.collections.includes("women")} onClick={() => toggleCollection("women")} className={chipCls(draft.collections.includes("women"))}>Women’s</button>
                    {EDITS.map((c) => <button key={c} type="button" aria-pressed={draft.collections.includes(c)} onClick={() => toggleCollection(c, "women")} className={chipCls(draft.collections.includes(c))}>{COLLECTIONS[c].label.replace("The ", "")}</button>)}
                  </div>
                </Group>
              )}
              {isFashion(draft.category) && (
                <Field label="Garment (adds the size guide and fabric)">
                  <select value={draft.garment} onChange={(e) => setGarment(e.target.value)} className={inputCls}>
                    <option value="">Not listed, I’ll describe it below</option>
                    {Object.values(GARMENTS).map((g) => <option key={g.key} value={g.key}>{g.name}</option>)}
                  </select>
                </Field>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Badge (optional)">
                  <input value={draft.badge} onChange={(e) => setDraft({ ...draft, badge: e.target.value })} className={inputCls} placeholder="NEW" />
                </Field>
                <Field label="In the shop?">
                  <button type="button" onClick={() => setDraft({ ...draft, active: !draft.active })} className={`w-full min-h-[44px] py-2.5 text-[13px] rounded-xl border ${draft.active ? "bg-[#131315] text-white border-[#131315]" : "bg-white border-black/10"}`}>
                    {draft.active ? "Yes, shoppers can see it" : "No, keep it hidden"}
                  </button>
                </Field>
              </div>

              <Group label={`Photos (${draft.images.length + pending.length})`}>
                {(draft.images.length > 0 || pending.length > 0) && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {draft.images.map((u, i) => (
                      <div key={`img-${i}`} className="relative group aspect-[3/4] bg-black/[0.03] overflow-hidden border border-black/10 rounded-xl">
                        <img src={u} alt={`Product image ${i + 1}`} className="w-full h-full object-cover" />
                        {i === 0 && <span className="absolute top-1.5 left-1.5 bg-[#131315] text-white text-[9px] tracking-[0.1em] px-1.5 py-0.5 rounded">MAIN</span>}
                        <button onClick={() => setDraft({ ...draft, images: draft.images.filter((_, j) => j !== i) })} aria-label="Remove image" className="absolute top-1.5 right-1.5 w-9 h-9 bg-white rounded-full text-xs shadow hover:bg-black hover:text-white transition-colors">
                          ✕
                        </button>
                        <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
                          {i > 0 ? <button type="button" onClick={() => moveImage(i, -1)} aria-label="Move photo earlier" className="w-9 h-9 bg-white rounded-full shadow">←</button> : <span />}
                          {i < draft.images.length - 1 && <button type="button" onClick={() => moveImage(i, 1)} aria-label="Move photo later" className="w-9 h-9 bg-white rounded-full shadow">→</button>}
                        </div>
                      </div>
                    ))}
                    {pending.map((u) => (
                      <div key={u} className="relative aspect-[3/4] bg-black/[0.03] overflow-hidden border border-dashed border-[#C9A96E] rounded-xl">
                        <img src={u} alt="Uploading preview" className="w-full h-full object-cover opacity-70" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-white/40">
                          <span className="w-5 h-5 rounded-full border-2 border-[#8C6A2F] border-t-transparent animate-spin" />
                          <span className="text-[9px] tracking-[0.12em] uppercase font-medium text-[#8C6A2F]">Uploading</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex flex-wrap gap-2 mt-2">
                  <label className={`cursor-pointer border border-[#131315] rounded-xl px-4 py-2.5 text-[13px] font-medium hover:bg-[#131315] hover:text-white transition-colors ${uploading ? "opacity-60 pointer-events-none" : ""}`}>
                    {uploading ? "Uploading" : "Upload images"}
                    <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { uploadMany(e.target.files); e.target.value = ""; }} />
                  </label>
                  <div className="flex gap-2 flex-1 min-w-[220px]">
                    <input
                      value={urlInput}
                      onChange={(e) => { setUrlInput(e.target.value); setUrlBroken(false); }}
                      placeholder="Or paste image URL"
                      className={inputCls}
                    />
                    <GhostButton onClick={() => { if (urlInput.trim()) { setDraft({ ...draft, images: [...draft.images, urlInput.trim()] }); setUrlInput(""); setUrlBroken(false); } }}>
                      Add
                    </GhostButton>
                  </div>
                </div>
                {/^https?:\/\//i.test(urlInput.trim()) && (
                  <div className="mt-2 flex items-center gap-3 border border-black/10 rounded-xl p-2 bg-white">
                    {urlBroken ? (
                      <div className="w-12 h-14 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center text-red-700 text-lg">!</div>
                    ) : (
                      <img src={urlInput.trim()} alt="Pasted URL preview" onError={() => setUrlBroken(true)} className="w-12 h-14 rounded-lg object-cover bg-black/[0.03]" />
                    )}
                    <div className="text-[11px] leading-4 text-[#6E6E73]">
                      {urlBroken ? "This URL does not load as an image. Check the link and try again." : "Live preview of the pasted link. Looks good? Hit Add."}
                    </div>
                  </div>
                )}
                <p className="text-[11px] text-[#8A8A90] mt-1">The first photo is the one shoppers see first. Use the arrows to change the order.</p>
              </Group>

              <Group label="Colors (tag one photo per color)">
                <div className="space-y-3">
                  {draft.colors.map((c, i) => (
                    <div key={i} className="border border-black/10 rounded-xl p-3 space-y-2.5 bg-white">
                      <div className="flex gap-2 items-start">
                        <ColorField
                          value={{ name: c.name, hex: c.hex }}
                          onChange={(v) => { const n = [...draft.colors]; n[i] = { ...n[i], name: v.name, hex: v.hex }; setDraft({ ...draft, colors: n }); }}
                        />
                        <button onClick={() => { setDraft({ ...draft, colors: draft.colors.filter((_, j) => j !== i) }); setTagging(null); }} aria-label="Remove color" className="min-w-[44px] min-h-[44px] shrink-0 inline-flex items-center justify-center text-red-700">✕</button>
                      </div>
                      <div className="flex items-center gap-3">
                        {c.image ? (
                          <img src={c.image} alt="" className="w-12 h-14 rounded-lg object-cover border-2 border-[#131315] shrink-0" />
                        ) : (
                          <div className="w-12 h-14 rounded-lg border border-dashed border-black/20 bg-black/[0.03] flex items-center justify-center text-[10px] text-[#8A8A90] shrink-0 text-center leading-tight">No<br />image</div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-[12px] font-medium">{c.image ? "Preview tagged ✓" : "No preview tagged"}</div>
                          <div className="text-[11px] text-[#8A8A90]">Shown on the product page when this color is picked.</div>
                        </div>
                        {c.image ? (
                          <button
                            onClick={() => { const n = [...draft.colors]; const { image: _drop, ...rest } = n[i]; n[i] = rest; setDraft({ ...draft, colors: n }); }}
                            className="shrink-0 min-h-[44px] px-3 text-[13px] text-red-700 underline underline-offset-4"
                          >
                            Untag
                          </button>
                        ) : (
                          draft.images.length > 0 && (
                            <button
                              onClick={() => setTagging(tagging === i ? null : i)}
                              className="shrink-0 min-h-[44px] px-4 text-[13px] rounded-lg border border-black/10"
                            >
                              {tagging === i ? "Close" : "Tag image"}
                            </button>
                          )
                        )}
                      </div>
                      {tagging === i && draft.images.length > 0 && (
                        <div>
                          <div className="text-[13px] text-[#8A8A90] mb-1.5">Tap an image to tag it to {c.name || "this color"}</div>
                          <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                            {draft.images.map((u) => (
                              <button
                                key={u}
                                onClick={() => { const n = [...draft.colors]; n[i] = { ...n[i], image: u }; setDraft({ ...draft, colors: n }); setTagging(null); }}
                                className="aspect-[3/4] overflow-hidden rounded-lg border-2 border-black/10 hover:border-[#131315] transition-colors"
                              >
                                <img src={u} alt="" className="w-full h-full object-cover" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      {tagging === i && draft.images.length === 0 && (
                        <p className="text-[11px] text-[#8A8A90]">Add product images above first, then tag one here.</p>
                      )}
                    </div>
                  ))}
                  <GhostButton onClick={() => setDraft({ ...draft, colors: [...draft.colors, { name: "", hex: "#C9A96E" }] })}>Add color</GhostButton>
                </div>
              </Group>

              <Group label={`Sizes (${draft.sizes.length} selected)`}>
                <div className="space-y-3">
                  {SIZE_GROUPS.map((g) => (
                    <div key={g.label}>
                      <div className="text-[13px] text-[#8A8A90] mb-1.5">{g.label}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {g.sizes.map((s) => {
                          const on = draft.sizes.includes(s);
                          return (
                            <button
                              key={s}
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  sizes: on ? draft.sizes.filter((x) => x !== s) : sortSizes([...draft.sizes, s]),
                                })
                              }
                              className={`min-w-[44px] px-3 py-2 text-[12px] font-medium rounded-lg border transition-colors ${
                                on ? "bg-[#131315] text-white border-[#131315]" : "bg-white border-black/10 hover:border-[#131315]"
                              }`}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  {draft.sizes.filter((s) => !SIZE_ORDER.includes(s)).length > 0 && (
                    <div>
                      <div className="text-[13px] text-[#8A8A90] mb-1.5">Custom</div>
                      <div className="flex flex-wrap gap-1.5">
                        {draft.sizes
                          .filter((s) => !SIZE_ORDER.includes(s))
                          .map((s) => (
                            <button
                              key={s}
                              onClick={() => setDraft({ ...draft, sizes: draft.sizes.filter((x) => x !== s) })}
                              title="Remove"
                              className="min-w-[44px] px-3 py-2 text-[12px] font-medium rounded-lg bg-[#131315] text-white border border-[#131315]"
                            >
                              {s} ✕
                            </button>
                          ))}
                      </div>
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      value={customSize}
                      onChange={(e) => setCustomSize(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const v = customSize.trim();
                          if (v) setDraft({ ...draft, sizes: sortSizes([...draft.sizes, v]) });
                          setCustomSize("");
                        }
                      }}
                      placeholder="Custom size, e.g. 60×80"
                      className={inputCls}
                    />
                    <GhostButton
                      onClick={() => {
                        const v = customSize.trim();
                        if (v) setDraft({ ...draft, sizes: sortSizes([...draft.sizes, v]) });
                        setCustomSize("");
                      }}
                    >
                      Add
                    </GhostButton>
                  </div>
                </div>
              </Group>

              <Field label="Description">
                <textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={4} className={inputCls} />
              </Field>

              <Field label="Details (one per line)">
                <textarea value={draft.details} onChange={(e) => setDraft({ ...draft, details: e.target.value })} rows={4} className={inputCls} />
              </Field>

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <PrimaryButton onClick={save} disabled={saving} className="sm:flex-1">{saving ? "Saving" : "Save product"}</PrimaryButton>
                <GhostButton onClick={closeDraft}>Cancel</GhostButton>
              </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
