import { z } from "zod";
import { nailSets } from "@/data/anvera-nails";
import { db, endpoint, rateLimit, session, ShopError } from "@/lib/server";

export const dynamic = "force-dynamic";

const product = z.string().refine(id => nailSets.some(set => set.id === id), "Unknown nail set.");
const review = z.object({
  product,
  stars: z.number().int().min(1).max(5),
  body: z.string().trim().min(5, "Please add a few words about the set.").max(800),
});

export const GET = endpoint(async request => {
  const sql = db();
  const params = request.nextUrl.searchParams;
  if (!params.has("product")) {
    const totals = await sql`
      SELECT product_id, count(*)::int AS count, round(avg(stars), 1)::float AS average
      FROM store_reviews GROUP BY product_id`;
    return Object.fromEntries(totals.map(row => [row.product_id, { count: row.count, average: row.average }]));
  }
  const id = product.parse(params.get("product"));
  const offset = z.coerce.number().int().min(0).max(1000000).parse(params.get("offset") ?? 0);
  const user = await session();
  const buyer = user?.customer_id ?? null;
  const [entries, [info]] = await sql.transaction([
    sql`SELECT stars, body, updated_at, verified FROM store_reviews WHERE product_id = ${id}
        ORDER BY updated_at DESC, id LIMIT 5 OFFSET ${offset}`,
    sql`SELECT count(*)::int AS count, round(avg(stars), 1)::float AS average,
        EXISTS (SELECT 1 FROM orders WHERE customer_id = ${buyer} AND status = 'Delivered'
                AND items @> ${JSON.stringify([{ id }])}::jsonb) AS eligible,
        (SELECT json_build_object('stars', stars, 'body', body) FROM reviews
         WHERE customer_id = ${buyer} AND product_id = ${id}) AS mine
        FROM store_reviews WHERE product_id = ${id}`,
  ]);
  return { entries, ...info, signedIn: Boolean(buyer) };
});

export const POST = endpoint(async request => {
  const user = await session();
  if (user?.staff) {
    const form = z.object({
      product, consent: z.literal(true),
      entries: z.array(review.omit({ product: true })).min(1).max(10),
    }).parse(await request.json());
    const sql = db();
    const inserted = await sql`
      INSERT INTO offline_reviews(product_id, stars, body)
      SELECT ${form.product}, stars, body
      FROM jsonb_to_recordset(${JSON.stringify(form.entries)}::jsonb) AS input(stars smallint, body text)
      ON CONFLICT (product_id, body) DO NOTHING RETURNING id`;
    return { added: inserted.length };
  }
  if (!user?.customer_id) throw new ShopError("Sign in with the account you ordered from.", 401);
  const { product: id, stars, body } = review.parse(await request.json());
  const sql = db();
  await rateLimit("reviews:" + user.customer_id, 25);
  // Eligibility and publication are checked in a single statement.
  const rows = await sql`
    INSERT INTO reviews(customer_id, product_id, stars, body)
    SELECT ${user.customer_id}, ${id}, ${stars}, ${body}
    WHERE EXISTS (SELECT 1 FROM orders WHERE customer_id = ${user.customer_id}
                  AND status = 'Delivered' AND items @> ${JSON.stringify([{ id }])}::jsonb)
    ON CONFLICT (customer_id, product_id) DO UPDATE
    SET stars = excluded.stars, body = excluded.body, updated_at = now()
    RETURNING stars`;
  if (!rows.length) throw new ShopError("You can review this set once your order is delivered.", 403);
  return { saved: true };
});
