import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ShippingTable } from "@/components/shipping-table";
import type { PageBlock } from "@/lib/content";

/** Turns {email} and [words](/link) into links. Everything else stays plain text. */
function inline(text: string, email: string): ReactNode[] {
  return text.split(/(\{email\}|\[[^\]]+\]\((?:\/|https:\/\/)[^)\s]*\))/).map((part, i) => {
    if (part === "{email}") return <a key={i} href={`mailto:${email}`}>{email}</a>;
    const link = /^\[([^\]]+)\]\((.+)\)$/.exec(part);
    return link ? <Link key={i} href={link[2]}>{link[1]}</Link> : <Fragment key={i}>{part}</Fragment>;
  });
}

/**
 * The owner's text for an information page. An empty line starts a new paragraph,
 * lines starting with "- " or "1. " make a list, and {times} shows the delivery table.
 */
export function PageText({ blocks, email }: { blocks: PageBlock[]; email: string }) {
  return blocks.filter((b) => b.h.trim() || b.t.trim()).map((b, n) => (
    <section key={n}>
      {b.h.trim() && <h2>{b.h}</h2>}
      {b.t.split(/\n{2,}/).filter((p) => p.trim()).map((p, i) => {
        const gap = i ? "mt-3" : undefined;
        const lines = p.trim().split("\n");
        if (p.trim() === "{times}") return <div key={i} className="mt-4"><ShippingTable /></div>;
        if (lines.every((l) => /^- /.test(l))) return <ul key={i} className={gap}>{lines.map((l, k) => <li key={k}>{inline(l.slice(2), email)}</li>)}</ul>;
        if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i} className={gap}>{lines.map((l, k) => <li key={k}>{inline(l.replace(/^\d+\. /, ""), email)}</li>)}</ol>;
        return <p key={i} className={`whitespace-pre-line ${gap ?? ""}`}>{inline(p.trim(), email)}</p>;
      })}
    </section>
  ));
}
