import type { Metadata } from "next";
import Link from "next/link";
import { LegalLayout } from "@/components/legal-layout";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach Gold Interest customer support.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { contact } = await getSiteContent();
  return (
    <LegalLayout title="Contact" subtitle="Questions about a size, a design or an order? Send us an email and a person will answer.">
      <section>
        <h2>Customer support</h2>
        <p><a href={`mailto:${contact.email}`} className="break-words text-lg font-medium text-ink">{contact.email}</a></p>
        <p>{contact.hours}</p>
      </section>
      <section>
        <h2>About an order</h2>
        <p>Include your order number and the email you used at checkout. If something arrived damaged or wrong, add photos and write within 48 hours of delivery.</p>
      </section>
      <section>
        <h2>Quick answers</h2>
        <ul>
          <li><Link href="/account">Find an order</Link></li>
          <li><Link href="/shipping">Shipping costs and delivery times</Link></li>
          <li><Link href="/returns">Returns and refunds</Link></li>
          <li><Link href="/help">Help and FAQs</Link></li>
        </ul>
      </section>
      <p className="text-sm text-muted">Gold Interest is an online store. We do not have a shop to visit.</p>
    </LegalLayout>
  );
}
