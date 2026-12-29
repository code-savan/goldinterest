import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal-layout";
import { OrderLookup, WishlistLink } from "@/components/order-lookup";

export const metadata: Metadata = {
  title: "Your orders",
  description: "Check the status of a Gold Interest order.",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <LegalLayout title="Your orders" subtitle="No account needed. Enter your order number and the email you used at checkout.">
      <OrderLookup />
      <WishlistLink />
    </LegalLayout>
  );
}
