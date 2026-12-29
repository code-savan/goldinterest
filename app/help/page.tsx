import type { Metadata } from "next";
import Link from "next/link";
import { LegalLayout } from "@/components/legal-layout";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Help and FAQs",
  description: "Answers about ordering, sizes, shipping and returns at Gold Interest.",
  alternates: { canonical: "/help" },
};

export default async function HelpPage() {
  const { faq, contact } = await getSiteContent();
  return (
    <LegalLayout title="Help and FAQs" subtitle="The questions we hear most, answered.">
      <div className="border-t border-border">
        {faq.items.map((f) => (
          <details key={f.q} id={/size/i.test(f.q) ? "sizing" : undefined} className="group scroll-mt-32 border-b border-border">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 font-medium text-ink [&::-webkit-details-marker]:hidden">
              {f.q}
              <span aria-hidden="true" className="relative h-3 w-3 shrink-0 before:absolute before:left-0 before:top-1/2 before:h-px before:w-3 before:bg-ink after:absolute after:left-1/2 after:top-0 after:h-3 after:w-px after:bg-ink after:transition-transform group-open:after:scale-y-0" />
            </summary>
            <p className="pb-6 pr-8 text-charcoal">{f.a}</p>
          </details>
        ))}
      </div>
      <section>
        <h2>Still need a hand?</h2>
        <p>Email <a href={`mailto:${contact.email}`}>{contact.email}</a>, {contact.hours}. You can also read our <Link href="/shipping">shipping</Link> and <Link href="/returns">returns</Link> pages, or <Link href="/account">find an order</Link>.</p>
      </section>
    </LegalLayout>
  );
}
