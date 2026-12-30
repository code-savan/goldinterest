"use client";

import { useState } from "react";
import { inputCls } from "@/components/admin/ui";

export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("That file is not a picture. Choose a JPG, PNG or WebP.");
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "The upload failed. Try again, or paste a picture link.");
  return data.url;
}

/** One picture: drop a file on it, upload, or paste a link. */
export function ImageField({ label, value, fallback = "", onChange, focus }: { label: string; value: string; fallback?: string; onChange: (url: string) => void; focus?: string }) {
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [err, setErr] = useState("");
  const [link, setLink] = useState(false);
  const src = value || fallback;
  const take = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    setErr("");
    try { onChange(await uploadImage(f)); } catch (e) { setErr(e instanceof Error ? e.message : "The upload failed. Try again."); } finally { setBusy(false); }
  };

  return (
    <div role="group" aria-label={label}>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files[0]); }}
        className={`flex items-center gap-3 rounded-xl border p-2.5 ${over ? "border-[#C9A96E] bg-[#C9A96E]/10" : "border-black/10"}`}
      >
        {src ? <img src={src} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0" style={{ objectPosition: focus }} /> : <span className="w-16 h-16 rounded-lg border border-dashed border-black/25 shrink-0" />}
        <div className="min-w-0">
          <div className="text-[13px] font-medium">{label}</div>
          <div className="flex flex-wrap gap-x-4 text-[13px]">
            <label className="min-h-11 inline-flex items-center underline underline-offset-4 cursor-pointer has-[:focus-visible]:outline-2">
              {busy ? "Uploading…" : src ? "Change picture" : "Upload a picture"}
              <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; void take(f); }} />
            </label>
            <button type="button" onClick={() => setLink(!link)} aria-expanded={link} className="min-h-11 text-[#6E6E73] underline underline-offset-4">Use a link</button>
            {value && fallback && value !== fallback && <button type="button" onClick={() => onChange("")} className="min-h-11 text-[#6E6E73] underline underline-offset-4">Put back the original</button>}
          </div>
        </div>
      </div>
      {link && <input aria-label={`${label} link`} value={value} onChange={(e) => onChange(e.target.value.trim())} placeholder="https://…" inputMode="url" className={`mt-2 ${inputCls}`} />}
      {err && <p role="alert" className="mt-2 text-[13px] text-red-700">{err}</p>}
    </div>
  );
}
