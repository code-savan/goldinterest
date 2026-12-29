import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal-layout";
import { ShippingTable } from "@/components/shipping-table";
import { SHIPPING } from "@/lib/shipping";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Shipping Information",
  description: "Where Gold Interest ships, what it costs and how long delivery takes.",
  alternates: { canonical: "/shipping" },
};

export default async function ShippingPage() {
  const { contact } = await getSiteContent();
  return (
    <LegalLayout title="Shipping Information" subtitle="Where we ship, what it costs and how long it takes." updated="December 28, 2026">
      <section>
        <h2>Cost</h2>
        <p>{SHIPPING.cost}, with no minimum spend.</p>
      </section>
      <section>
        <h2>Where we ship</h2>
        <p>We ship to the United States, Spain, the rest of the EU, the United Kingdom, Canada and most other countries. If yours is not listed at checkout, choose Other or email us first.</p>
      </section>
      <section>
        <h2>Delivery times</h2>
        <p>Your order is made after you buy it, which takes {SHIPPING.production}. Delivery time is added on top.</p>
        <div className="mt-4"><ShippingTable /></div>
        <p className="mt-4">These are estimates, not guarantees. Customs, weather and busy periods can add time. If you order clothing and wall art together, they may arrive in separate parcels.</p>
      </section>
      <section>
        <h2>Customs and import taxes</h2>
        <p>An order that crosses a customs border can be charged import tax or duty by the destination country. If that happens, the carrier will contact you before delivery.</p>
      </section>
      <section>
        <h2>Digital posters</h2>
        <p>Printable posters sold as a download are not shipped. If your files have not reached you, email us with your order number.</p>
      </section>
      <section>
        <h2>Something late or missing?</h2>
        <p>Email <a href={`mailto:${contact.email}`}>{contact.email}</a> with your order number and we will look into it with the carrier.</p>
      </section>
    </LegalLayout>
  );
}
