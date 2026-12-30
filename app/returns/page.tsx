import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal-layout";
import { PageText } from "@/components/page-text";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Returns and Refunds",
  description: "What we replace or refund, and how to report a problem with your order.",
  alternates: { canonical: "/returns" },
};

export default async function ReturnsPage() {
  const { contact, pages } = await getSiteContent();
  return (
    <LegalLayout title="Returns and Refunds" subtitle="If something arrives damaged, faulty or wrong, we replace it or refund it. Everything else is final sale." updated="December 28, 2026">
      <PageText blocks={pages.returns} email={contact.email} />
    </LegalLayout>
  );
}
