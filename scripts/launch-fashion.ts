/**
 * Loads the fashion launch pieces (lib/launch.ts) into the shop database.
 *
 *   npm run launch:fashion              shows what would happen, changes nothing
 *   npm run launch:fashion -- --write   adds missing pieces, hidden from shoppers
 *   npm run launch:fashion -- --publish makes the loaded pieces visible
 *
 * Existing products are never edited or removed.
 */
import { existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import { draftProducts } from "@/lib/launch";

const mode = process.argv.includes("--publish") ? "publish" : process.argv.includes("--write") ? "write" : "preview";

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing.");
  const sql = neon(process.env.DATABASE_URL);
  const drafts = draftProducts();
  const ids = drafts.map((d) => d.id);

  const taken = await sql`SELECT id, slug FROM products`;
  const missing = drafts.filter((d) => !taken.some((t) => t.id === d.id));
  const clash = missing.filter((d) => taken.some((t) => t.slug === d.slug));
  if (clash.length) throw new Error(`Another product already uses: ${clash.map((c) => c.slug).join(", ")}`);
  console.log(`${drafts.length} launch pieces, ${missing.length} not in the shop yet.`);

  if (mode === "preview") return console.log("Preview only. Nothing was changed.");

  const [{ ready }] = await sql`SELECT to_regclass('product_merch') IS NOT NULL AS ready`;
  if (!ready) throw new Error('Press "Sync database" in the admin first.');

  if (mode === "publish") {
    const on = await sql`UPDATE products SET active = true, updated_at = NOW()
      WHERE id = ANY(${ids}) AND active = false RETURNING id`;
    return console.log(`${on.length} pieces are now visible.`);
  }

  // One transaction, so a failure leaves nothing half loaded.
  await sql.transaction(
    missing.flatMap((p) => [
      sql`INSERT INTO products (id, slug, name, category, price, rating, reviews, colors, sizes, description, details, images, active, created_at)
        VALUES (${p.id}, ${p.slug}, ${p.name}, ${p.category}, ${p.price}, 0, 0, ${JSON.stringify(p.colors)}::jsonb, ${JSON.stringify(p.sizes ?? null)}::jsonb,
          ${p.description}, ${JSON.stringify(p.details)}::jsonb, ${JSON.stringify(p.images)}::jsonb, false, ${p.createdAt ?? null})
        ON CONFLICT (id) DO NOTHING`,
      sql`INSERT INTO product_merch (product_id, collections, garment)
        VALUES (${p.id}, ${JSON.stringify(p.collections ?? [])}::jsonb, ${p.garment ?? null})
        ON CONFLICT (product_id) DO NOTHING`,
    ])
  );
  console.log(`${missing.length} pieces added, hidden until you publish them.`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
