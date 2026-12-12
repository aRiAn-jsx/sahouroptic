import { cookies } from "next/headers";
import { randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { z } from "zod";
import { db, latest } from "@/lib/database";
import { statuses, defaults } from "@/lib/catalog";
import { ALBUMS } from "@/lib/content";

const hash = (s: string) => createHash("sha256").update(s).digest();
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
const str = z.string().trim().min(1).max(5000);
const money = z.number().int().min(0).max(1e11);
const schemas = {
  products: z.object({
    name: str,
    brand: str,
    price: money.positive(),
    oldPrice: money.optional(),
    inStock: z.boolean(),
    bestSeller: z.boolean().optional(),
    isNew: z.boolean().optional(),
    size: str,
    material: str,
    description: str,
  }),
  services: z.object({
    title: str,
    desc: str,
    minutes: z.number().int().min(1).max(360),
  }),
  posts: z.object({
    title: str,
    excerpt: str,
    category: str,
    date: str,
    read: z.number().int().min(1).max(600),
    body: z
      .array(z.object({ h: z.string().max(500).optional(), p: str }))
      .min(1)
      .max(100),
  }),
  gallery: z
    .object({
      title: str,
      alt: str,
      album: z.enum(ALBUMS.map((a) => a.id)),
      photo: z.union([
        z.string().regex(/^\/api\/photos\/[a-f0-9-]{36}$/),
        z.string().regex(/^\/images\/[\w/-]+\.(jpg|webp|png|jpeg)$/i),
      ]),
      consent: z.boolean().optional(),
    })
    .refine((g) => g.album !== "before-after" || g.consent),
  prices: z.object(
    Object.fromEntries(
      Object.keys(defaults.prices).map((k) => [k, money.positive()]),
    ),
  ),
  about: z.object({ intro: str, story: str, range: str, advice: str }),
  contact: z.object({
    address: str,
    hours: str,
    closed: str,
    mobile: z.string().regex(/^09\d{9}$/),
    phone: z.string().regex(/^0\d{10}$/),
    instagram: z.url({ protocol: /^https$/ }),
    bale: z.url({ protocol: /^https$/ }),
  }),
};
function dashboard() {
  const sql = db();
  return Response.json(
    {
      ...latest(),
      tickets: sql
        .prepare(
          "SELECT id,kind,name,phone,details,status,slot,created,note FROM tickets ORDER BY created DESC",
        )
        .all(),
      history: sql
        .prepare(
          "SELECT id,created,label FROM versions ORDER BY id DESC LIMIT 50",
        )
        .all(),
    },
    { headers: { "Cache-Control": "private,no-store" } },
  );
}
async function authorized() {
  const token = (await cookies()).get("sahour")?.value;
  const pass = process.env.SAHOUR_ADMIN_PASSWORD;
  return (
    pass &&
    pass.length >= 16 &&
    token &&
    db()
      .prepare("SELECT 1 FROM sessions WHERE token=? AND expires>?")
      .get(hash(token + pass).toString("hex"), Date.now())
  );
}
export async function GET() {
  return (await authorized()) ? dashboard() : fail("ورود لازم است", 401);
}
export async function POST(req: Request) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length")) > 150000
  )
    return fail("درخواست نامعتبر");
  const body = await req.json().catch(() => null);
  if (!body) return fail("درخواست نامعتبر");
  const sql = db(),
    jar = await cookies(),
    now = Date.now(),
    pass = process.env.SAHOUR_ADMIN_PASSWORD;
  if (body.action === "login") {
    if (!pass || pass.length < 16)
      return fail("ورود مدیریت در سرور تنظیم نشده است.", 503);
    sql.prepare("DELETE FROM attempts WHERE at<?").run(now - 300000);
    if (
      Number(sql.prepare("SELECT COUNT(*) AS n FROM attempts").get()?.n) >= 10
    )
      return fail("چند دقیقه دیگر دوباره تلاش کنید.", 429);
    if (
      typeof body.password !== "string" ||
      !timingSafeEqual(hash(pass), hash(body.password))
    ) {
      sql.prepare("INSERT INTO attempts VALUES(?)").run(now);
      return fail("رمز عبور درست نیست.", 401);
    }
    const token = randomBytes(32).toString("hex");
    sql.prepare("DELETE FROM sessions WHERE expires<?").run(now);
    sql
      .prepare("INSERT INTO sessions VALUES(?,?)")
      .run(hash(token + pass).toString("hex"), now + 28800000);
    jar.set("sahour", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 28800,
      path: "/",
    });
    return dashboard();
  }
  if (!(await authorized())) return fail("دوباره وارد شوید.", 401);
  if (body.action === "logout") {
    sql
      .prepare("DELETE FROM sessions WHERE token=?")
      .run(hash(jar.get("sahour")!.value + pass).toString("hex"));
    jar.delete("sahour");
    return Response.json({});
  }
  if (body.action === "ticket") {
    const input = z
      .object({ id: str, status: str, note: z.string().max(3000) })
      .safeParse(body);
    if (!input.success) return fail("اطلاعات نامعتبر");
    const { id, status, note } = input.data;
    const row = sql
      .prepare("SELECT kind,status FROM tickets WHERE id=?")
      .get(id);
    if (!row || !statuses[row.kind as keyof typeof statuses].includes(status))
      return fail("وضعیت نامعتبر");
    if (
      row.kind === "bookings" &&
      row.status === "لغو شد" &&
      status !== row.status
    )
      return fail("نوبت لغوشده قابل بازگشت نیست.");
    sql
      .prepare(
        "UPDATE tickets SET status=?,note=?,details=CASE WHEN ?='لغو شد' AND slot IS NOT NULL THEN details || char(10) || slot ELSE details END,slot=CASE WHEN ?='لغو شد' THEN NULL ELSE slot END WHERE id=?",
      )
      .run(status, note, status, status, id);
    return dashboard();
  }
  const { catalog, version } = latest();
  if (body.version !== version)
    return fail("محتوا تغییر کرده است. ابتدا بازخوانی کنید.", 409);
  let label = "",
    data = JSON.stringify(catalog);
  if (body.action === "restore" && Number.isSafeInteger(body.id)) {
    const prev = sql
      .prepare("SELECT data FROM versions WHERE id=?")
      .get(body.id);
    if (!prev && body.id !== 0) return fail("نسخه پیدا نشد");
    data = String(prev?.data ?? JSON.stringify(defaults));
    label = "بازگردانی نسخه " + body.id;
  } else {
    const key = body.section as keyof typeof schemas;
    if (!Object.hasOwn(schemas, key)) return fail("بخش نامعتبر");
    const group = catalog[key],
      idx = body.index;
    const target = Array.isArray(group) ? group[idx] : group;
    if (!target || !Number.isSafeInteger(idx) || idx < 0)
      return fail("ردیف نامعتبر");
    if (
      body.action === "delete" &&
      key === "gallery" &&
      catalog.gallery.length > 1
    )
      catalog.gallery.splice(idx, 1);
    else {
      if (
        key === "gallery" &&
        !defaults.gallery.some((g) => g.photo === body.item?.photo) &&
        !(
          typeof body.item?.photo === "string" &&
          sql
            .prepare("SELECT 1 FROM photos WHERE id=?")
            .get(body.item.photo.split("/").pop())
        )
      )
        return fail("تصویر را بارگذاری کنید.");
      const check = schemas[key].safeParse(body.item);
      if (!check.success)
        return fail("مقدار نامعتبر در " + check.error.issues[0].path.join("."));
      if (
        body.action === "copy" &&
        Array.isArray(group) &&
        ["products", "gallery", "posts"].includes(key)
      ) {
        const item = { ...target, ...check.data };
        if (key === "gallery") Object.assign(item, { id: crypto.randomUUID() });
        else {
          if (
            !/^[a-z0-9-]{2,80}$/.test(body.slug) ||
            typeof body.slug !== "string" ||
            group.some((x) => "slug" in x && x.slug === body.slug)
          )
            return fail("شناسه انگلیسی و یکتا لازم است.");
          Object.assign(item, { slug: body.slug });
        }
        (group as unknown[]).unshift(item);
      } else if (body.action === "save") Object.assign(target, check.data);
      else return fail("عملیات نامعتبر");
    }
    label =
      {
        products: "محصولات",
        gallery: "آلبوم",
        prices: "قیمت ساخت",
        contact: "تماس",
        services: "خدمات",
        posts: "مجله",
        about: "درباره ما",
      }[key] +
      " · " +
      String(body.item?.name || body.item?.title || "تنظیمات").slice(0, 80);
    data = JSON.stringify(catalog);
  }
  const result = sql
    .prepare(
      "INSERT INTO versions(created,label,data) SELECT ?,?,? WHERE (SELECT COALESCE(MAX(id),0) FROM versions)=?",
    )
    .run(now, label, data, version);
  return result.changes ? dashboard() : fail("ابتدا بازخوانی کنید", 409);
}

export async function PUT(req: Request) {
  if (!(await authorized())) return fail("ورود لازم است", 401);
  const length = Number(req.headers.get("content-length"));
  if (
    !length ||
    length > 6 * 1024 * 1024 ||
    !["image/jpeg", "image/webp", "image/png"].includes(
      req.headers.get("content-type") || "",
    )
  )
    return fail("عکس باید JPEG، PNG یا WebP و حداکثر ۶ مگابایت باشد.");
  try {
    const sharp = (await import("sharp")).default;
    const image = sharp(Buffer.from(await req.arrayBuffer()), {
      limitInputPixels: 30000000,
    });
    const meta = await image.metadata();
    if (!["jpeg", "webp", "png"].includes(meta.format))
      return fail("نوع تصویر مجاز نیست");
    const bytes = await image
      .rotate()
      .resize(2000, 2000, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 87 })
      .toBuffer();
    const id = crypto.randomUUID();
    db().prepare("INSERT INTO photos VALUES(?,?)").run(id, bytes);
    return Response.json({ photo: "/api/photos/" + id });
  } catch {
    return fail("خواندن تصویر ممکن نشد.");
  }
}
