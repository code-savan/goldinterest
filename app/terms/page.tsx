import type { Metadata } from "next";
import Link from "next/link";
import { LegalLayout } from "@/components/legal-layout";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "The terms that apply when you use or buy from Gold Interest.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const { contact } = await getSiteContent();
  return (
    <LegalLayout title="Terms and Conditions" subtitle="These terms apply when you use this store or buy from it." updated="December 28, 2026">
      <section>
        <h2>1. About us</h2>
        <p>Gold Interest is an online fashion and lifestyle brand established in 2024. Contact us at <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
      </section>
      <section>
        <h2>2. Products</h2>
        <p>We describe products as accurately as we can. Colours can look slightly different on your screen, and garment measurements can vary a little from the size guide. We may limit quantities, discontinue products or correct pricing errors.</p>
      </section>
      <section>
        <h2>3. Orders</h2>
        <p>Placing an order is an offer to buy. We may refuse or cancel an order because of a stock error, pricing error, suspected fraud or a delivery problem. If we cancel an order you have paid for, we refund it in full.</p>
      </section>
      <section>
        <h2>4. Price and payment</h2>
        <p>Prices are in US dollars. Payment is taken at checkout through Whop, using the payment methods shown there.</p>
      </section>
      <section>
        <h2>5. Delivery</h2>
        <p>Delivery times are estimates. See <Link href="/shipping">Shipping Information</Link> for costs, destinations and import taxes.</p>
      </section>
      <section>
        <h2>6. Final sale</h2>
        <p>All sales are final for a change of mind or a wrong size or colour choice, except where the law gives you a right to cancel. Items that arrive damaged, faulty or incorrect are replaced or refunded. See <Link href="/returns">Returns and Refunds</Link>.</p>
      </section>
      <section>
        <h2>7. Our designs</h2>
        <p>The designs, images and text on this site belong to Gold Interest or its licensors. Please do not copy or resell them without written permission.</p>
      </section>
      <section>
        <h2>8. Liability</h2>
        <p>As far as the law allows, our liability is limited to the price you paid for the product, and we are not liable for indirect losses. Nothing in these terms removes rights you have as a consumer where you live.</p>
      </section>
    </LegalLayout>
  );
}
