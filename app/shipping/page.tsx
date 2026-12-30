import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal-layout";
import { PageText } from "@/components/page-text";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Shipping Information",
  description: "Where Gold Interest ships, what it costs and how long delivery takes.",
  alternates: { canonical: "/shipping" },
};

export default async function ShippingPage() {
  const { contact, pages } = await getSiteContent();
  return (
    <LegalLayout title="Shipping Information" subtitle="Where we ship, what it costs and how long it takes." updated="December 28, 2026">
      <PageText blocks={pages.shipping} email={contact.email} />
    </LegalLayout>
  );
}
