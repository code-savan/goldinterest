"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Keeps an editable copy with undo, knows what changed, and warns before unsaved work is lost. */
export function useDraft<T extends object>(initial: T, send: (changed: Partial<T>, all: T) => Promise<void>) {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [past, setPast] = useState<T[]>([]);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");
  const last = useRef({ key: "", at: 0 });

  /** Quick changes to the same thing (typing, dragging) count as one undo step. */
  const change = useCallback((patch: Partial<T>, key = Object.keys(patch).join()) => {
    const now = Date.now();
    const fresh = last.current.key !== key || now - last.current.at > 1200;
    last.current = { key, at: now };
    setDraft((d) => {
      if (fresh) setPast((p) => [...p.slice(-39), d]);
      return { ...d, ...patch };
    });
    setState("idle");
  }, []);

  const undo = useCallback(() => {
    const prev = past.at(-1);
    if (!prev) return;
    last.current = { key: "", at: 0 };
    setDraft(prev);
    setPast(past.slice(0, -1));
    setState("idle");
  }, [past]);

  const keys = Object.keys(draft) as (keyof T)[];
  const dirty = keys.filter((k) => !same(draft[k], saved[k]));

  const save = async () => {
    if (!dirty.length) return;
    setState("saving");
    setError("");
    const sent = draft;
    try {
      await send(Object.fromEntries(dirty.map((k) => [k, sent[k]])) as Partial<T>, sent);
      setSaved(sent);
      setState("saved");
    } catch (e) {
      setError(e instanceof Error ? e.message : "That didn’t save. Try again.");
      setState("error");
    }
  };

  const changed = dirty.length > 0;
  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    // Links inside the admin do not trigger the browser's own warning.
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a[href]");
      if (a && a.getAttribute("target") !== "_blank" && !window.confirm("You have changes that are not saved. Leave without saving?")) { e.preventDefault(); e.stopPropagation(); }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", warn); document.removeEventListener("click", click, true); };
  }, [changed]);

  return { draft, change, undo, canUndo: past.length > 0, save, changed, state, error };
}

export async function put(url: string, body: unknown) {
  const res = await fetch(url, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  if (!res) throw new Error("No connection. Check your internet and save again.");
  if (res.status === 401) throw new Error("You have been logged out. Log in again in a new tab, then save here.");
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "That didn’t save. Try again.");
}
