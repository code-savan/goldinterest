import type { Metadata } from "next";
import Link from "next/link";
import { LegalLayout } from "@/components/legal-layout";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Returns and Refunds",
  description: "What we replace or refund, and how to report a problem with your order.",
  alternates: { canonical: "/returns" },
};

export default async function ReturnsPage() {
  const { contact } = await getSiteContent();
  const mail = <a href={`mailto:${contact.email}`}>{contact.email}</a>;
  return (
    <LegalLayout title="Returns and Refunds" subtitle="If something arrives damaged, faulty or wrong, we replace it or refund it. Everything else is final sale." updated="December 28, 2026">
      <section>
        <h2>What we replace or refund</h2>
        <ul>
          <li>Items damaged on the way to you</li>
          <li>Items with a fault, such as a print error or a failed seam</li>
          <li>The wrong item, size or colour compared with your order</li>
        </ul>
      </section>
      <section>
        <h2>How to report a problem</h2>
        <p>Email {mail} within 48 hours of delivery with:</p>
        <ol className="mt-2">
          <li>Your order number</li>
          <li>Photos of the item and its packaging</li>
          <li>A short description of what is wrong</li>
        </ol>
        <p className="mt-3">If your claim is approved, we send a replacement at no cost or refund the original payment method. Refunds take 5 to 10 business days to appear. If we need the item back, we pay for the return.</p>
      </section>
      <section>
        <h2>What is final sale</h2>
        <p>We do not offer returns or exchanges for a change of mind, or for a wrong size or colour choice. Please use the <Link href="/help#sizing">size guide</Link> on the product page before you order, or email us and we will help you choose.</p>
      </section>
      <section>
        <h2>Your legal rights</h2>
        <p>This policy does not affect any right you have under the consumer law of the country where you live. Where the law gives you a right to cancel an order, for example in the EU, we honour it. Email {mail} to use it.</p>
      </section>
    </LegalLayout>
  );
}
