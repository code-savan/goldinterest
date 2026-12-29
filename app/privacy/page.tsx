import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal-layout";
import { getSiteContent } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Gold Interest collects, uses and protects your information.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const { contact } = await getSiteContent();
  const mail = <a href={`mailto:${contact.email}`}>{contact.email}</a>;
  return (
    <LegalLayout title="Privacy Policy" subtitle="What we collect, why we need it and the choices you have." updated="December 28, 2026">
      <section>
        <h2>Who we are</h2>
        <p>Gold Interest runs this store and decides how your personal information is used. You can reach us at {mail}.</p>
      </section>
      <section>
        <h2>What we collect</h2>
        <ul>
          <li>Order details: your name, email, delivery address and what you bought</li>
          <li>Payment details: handled by our payment provider, Whop. We never see or store your full card number</li>
          <li>Site use: pages viewed and basic device information</li>
          <li>Messages and product reviews you send us</li>
        </ul>
      </section>
      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To make, deliver and support your order</li>
          <li>To send you messages about that order</li>
          <li>To improve the store, prevent fraud and meet legal duties</li>
        </ul>
      </section>
      <section>
        <h2>Our legal basis</h2>
        <p>If you are in the EU or UK, we use your data to carry out our contract with you, to meet legal duties such as tax records, and for our legitimate interest in running and protecting the store. Where we need your consent, we ask for it.</p>
      </section>
      <section>
        <h2>Who we share it with</h2>
        <p>Only the companies that help us run the store: payment processing, production and printing, delivery, email and website hosting. Some of them are outside your country. We do not sell your data.</p>
      </section>
      <section>
        <h2>Cookies and storage</h2>
        <p>Your bag and wishlist are saved in your own browser. We also use measurement tools from our payment provider to understand visits and purchases. You can clear or block these in your browser settings.</p>
      </section>
      <section>
        <h2>How long we keep it</h2>
        <p>Order records are kept for 6 years for tax and accounting. You can ask us to delete anything we are not required to keep.</p>
      </section>
      <section>
        <h2>Your rights</h2>
        <p>You can ask to see, correct, delete, move or restrict the data we hold about you, or object to how we use it. Email {mail}. You can also complain to the data protection authority where you live.</p>
      </section>
    </LegalLayout>
  );
}
