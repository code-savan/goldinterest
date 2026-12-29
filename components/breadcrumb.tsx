import Link from "next/link";

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center text-[13px] text-muted">
        {items.map((i, n) => (
          <li key={i.label} className="inline-flex items-center min-w-0">
            {n > 0 && <span className="px-2" aria-hidden="true">/</span>}
            {i.href ? <Link href={i.href} className="py-2 hover:text-ink hover:underline underline-offset-4">{i.label}</Link> : <span aria-current="page" className="py-2 text-ink">{i.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
