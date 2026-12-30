import { HomepageEditor } from "@/components/admin/homepage-editor";
import { getSiteContent } from "@/lib/site-content";
import { getBestsellerIds, getProducts, getPublicOffer, getSettings } from "@/lib/store";

export default async function AdminHomepagePage() {
  const [s, products, best, c] = await Promise.all([getSettings(), getProducts(), getBestsellerIds(), getSiteContent()]);
  const offer = await getPublicOffer();
  const { featuredIds, announcement, ...rest } = s;
  return (
    <HomepageEditor
      initial={{ announcement, featuredIds, home: c.home, layout: c.layout, categories: c.categories, sections: c.sections, footer: c.footer, contact: c.contact, socials: c.socials }}
      settings={{ ...rest }}
      products={products}
      best={best}
      offer={offer}
    />
  );
}
