import { WordsManager } from "@/components/admin/words-manager";
import { getSiteContent } from "@/lib/site-content";

export default async function AdminWordsPage() {
  const c = await getSiteContent();
  return <WordsManager faq={c.faq} pages={c.pages} contact={c.contact} socials={c.socials} footer={c.footer} />;
}
