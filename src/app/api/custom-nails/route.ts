import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";
import { db, endpoint, rateLimit, session, ShopError } from "@/lib/server";
import { designStages } from "@/lib/shop";

export const dynamic = "force-dynamic";

const picture = z.string().max(1_600_000).startsWith("data:image/jpeg;base64,/9j/");
const submission = z.object({
  requestKey: z.string().uuid(),
  name: z.string().trim().min(2, "Enter your name.").max(80),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
  preferences: z.string().trim().max(800),
  design: picture,
  outfit: picture.nullable(),
  consent: z.literal(true),
});
const idSchema = z.string().regex(/^CN-[0-9A-F]{16}$/);

// Only persist a freshly decoded image. Strip metadata, including location.
async function encodePhoto(input: string) {
  const bytes = Buffer.from(input.slice("data:image/jpeg;base64,".length), "base64");
  try {
    const image = sharp(bytes, { limitInputPixels: 4_000_000, failOn: "warning" });
    const meta = await image.metadata();
    if (meta.format !== "jpeg" || Math.min(meta.width, meta.height) < 64) throw new Error();
    const result = await image.rotate().resize(1500, 1500, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 }).toBuffer();
    return result.toString("base64");
  } catch {
    throw new ShopError("Please choose a clear, valid photo at least 64 pixels on each side.");
  }
}

export const POST = endpoint(async request => {
  const ip = request.headers.get("x-vercel-forwarded-for") ?? request.ip ?? "local";
  await rateLimit("designs:" + ip, 12);
  const form = submission.parse(await request.json());
  const design = await encodePhoto(form.design);
  const outfit = form.outfit ? await encodePhoto(form.outfit) : null;
  const id = "CN-" + randomBytes(8).toString("hex").toUpperCase();
  const sql = db();
  const [saved] = await sql`
    INSERT INTO custom_nails(id, request_key, name, phone, preferences, design, outfit)
    VALUES (${id}, ${form.requestKey}, ${form.name}, ${form.phone}, ${form.preferences},
            decode(${design}, 'base64'), decode(${outfit}, 'base64'))
    ON CONFLICT(request_key) DO UPDATE SET request_key=excluded.request_key
      WHERE custom_nails.name=excluded.name AND custom_nails.phone=excluded.phone
        AND custom_nails.preferences=excluded.preferences AND custom_nails.design=excluded.design
        AND custom_nails.outfit IS NOT DISTINCT FROM excluded.outfit
    RETURNING id`;
  if (!saved) throw new ShopError("This request was already submitted. Start a new request for changes.", 409);
  return { id: saved.id };
}, 3_300_000);

const change = z.object({
  id: idSchema, revision: z.number().int().nonnegative(), status: z.enum(designStages),
});

export const PATCH = endpoint(async request => {
  if (!(await session())?.staff) throw new ShopError("Staff sign-in required.", 403);
  const { id, status, revision } = change.parse(await request.json());
  const sql = db();
  const [saved] = await sql`UPDATE custom_nails SET status=${status}, revision=revision+1
    WHERE id=${id} AND revision=${revision} RETURNING id`;
  if (!saved) throw new ShopError("This request changed. Refresh before saving.", 409);
  return { id };
});

// Serve one photo on demand without exposing a public object URL or a cached copy.
export async function GET(request: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin",
  };
  if (!(await session())?.staff) return new Response(null, { status: 403, headers });
  const query = new URL(request.url).searchParams;
  const id = idSchema.safeParse(query.get("id"));
  const photo = z.enum(["design", "outfit"]).safeParse(query.get("photo"));
  if (!id.success || !photo.success) return new Response(null, { status: 400, headers });
  const sql = db();
  const [image] = await sql`SELECT encode(CASE WHEN ${photo.data} = 'design' THEN design ELSE outfit END, 'base64') AS content
    FROM custom_nails WHERE id=${id.data}`;
  if (!image?.content) return new Response(null, { status: 404, headers });
  return new Response(new Uint8Array(Buffer.from(image.content, "base64")), {
    headers: { ...headers, "Content-Type": "image/webp", "Content-Disposition": "inline" },
  });
}
