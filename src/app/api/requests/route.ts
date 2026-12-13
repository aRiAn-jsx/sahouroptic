import { z } from "zod";
import { db, catalog } from "@/lib/database";
import { BOOKING } from "@/lib/content";
import { FINISHES, LENSES } from "@/lib/options";
import { SHAPES, SHAPE_META } from "@/lib/shapes";
import { toman } from "@/lib/format";
const text = z.string().trim().min(1).max(500);
const color = z.string().regex(/^#[\da-f]{6}$/i);
const config = z.object({
  shape: z.enum(SHAPES),
  frameColor: color,
  templeColor: color,
  finish: z.enum(Object.keys(FINISHES) as (keyof typeof FINISHES)[]),
  lens: z.enum(Object.keys(LENSES) as (keyof typeof LENSES)[]),
});
const common = { name: text, phone: z.string().regex(/^09\d{9}$/) };
const schema = z.discriminatedUnion("kind", [
  z.object({
    ...common,
    kind: z.literal("orders"),
    city: z.string().max(80),
    address: text,
    postal: z.string().max(25),
    cart: z
      .array(
        z.object({
          slug: text.optional(),
          qty: z.number().int().min(1).max(999),
          price: z.number().int(),
          config: config.optional(),
        }),
      )
      .min(1)
      .max(100),
  }),
  z.object({
    ...common,
    kind: z.literal("bookings"),
    code: z.string().regex(/^\d{6}$/),
    secret: z.uuid(),
    service: text,
    date: z.iso.date(),
    time: text,
    note: z.string().max(1000).optional(),
    action: z.enum(["move", "cancel", "create"]),
  }),
]);
const error = (message: string) =>
  Response.json({ error: message }, { status: 400 });
export function GET() {
  return Response.json(
    db()
      .prepare("SELECT slot FROM tickets WHERE slot IS NOT NULL AND slot>=?")
      .all(new Date(Date.now() - 86400000).toISOString().slice(0, 10))
      .map((x) => x.slot),
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req: Request) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length")) > 64000
  )
    return error("درخواست نامعتبر");
  const result = schema.safeParse(await req.json().catch(() => null));
  if (!result.success) return error("اطلاعات واردشده را بررسی کنید.");
  const input = result.data,
    sql = db(),
    data = catalog();
  let details = "",
    slot = null,
    secret = null,
    id = "SO-" + crypto.randomUUID().slice(0, 12);
  if (input.kind === "orders") {
    let total = 0;
    for (const item of input.cart) {
      const c = item.config,
        p = data.products.find((p) => p.slug === item.slug);
      if ((item.slug && !p?.inStock) || (!p && !c))
        return error("موجودی کالا تغییر کرده است. سبد را بررسی کنید.");
      if (
        p &&
        c &&
        (!p.look ||
          p.look.shape !== c.shape ||
          p.look.finish !== c.finish ||
          p.look.frameColor !== c.frameColor ||
          p.look.templeColor !== c.templeColor ||
          (c.lens !== p.look.lens &&
            (LENSES[p.look.lens].sun || !["clear", "blue"].includes(c.lens))))
      )
        return error("مشخصات کالا با فروشگاه تطابق ندارد.");
      const extra =
        p?.look && c && !LENSES[p.look.lens].sun && c.lens !== p.look.lens
          ? LENSES[c.lens].price
          : 0;
      const price = p
        ? p.price + extra
        : data.prices[c!.shape] +
          FINISHES[c!.finish].price +
          LENSES[c!.lens].price;
      if (price !== item.price)
        return error("قیمت تغییر کرده است. کالا را دوباره به سبد اضافه کنید.");
      total += price * item.qty;
      details +=
        [
          item.qty + " × " + (p?.name || "سفارشی"),
          p?.slug,
          c &&
            [
              SHAPE_META[c.shape].fa,
              FINISHES[c.finish].fa,
              LENSES[c.lens].fa,
              c.frameColor,
              c.templeColor,
            ].join(" / "),
          toman(price),
        ]
          .filter(Boolean)
          .join(" · ") + "\n";
    }
    details +=
      "جمع " +
      toman(total) +
      "\n" +
      [input.city, input.address, input.postal].join(" · ");
  } else {
    const service = data.services.find((s) => s.id === input.service);
    if (!service) return error("خدمت انتخابی معتبر نیست");
    id = "B-" + input.code;
    secret = input.secret;
    slot = input.date + " " + input.time;
    const stamp = (s: string) => Date.parse(s.replace(" ", "T") + ":00+03:30");
    const row = sql
      .prepare("SELECT slot,moves,status FROM tickets WHERE id=? AND secret=?")
      .get(id, secret);
    if (input.action !== "create") {
      if (!row?.slot || stamp(String(row.slot)) <= Date.now())
        return error("این نوبت دیگر فعال نیست.");
      if (input.action === "cancel") {
        sql
          .prepare(
            "UPDATE tickets SET slot=NULL,status='لغو شد',details=details || char(10) || slot WHERE id=? AND secret=?",
          )
          .run(id, secret);
        return Response.json({ id });
      }
      if (
        Number(row.moves) >= BOOKING.maxReschedules ||
        stamp(String(row.slot)) - Date.now() <=
          BOOKING.rescheduleCutoffHours * 3600000
      )
        return error("مهلت یا تعداد مجاز جابه‌جایی تمام شده است.");
    }
    if (
      ![...BOOKING.slots.morning, ...BOOKING.slots.evening].includes(
        input.time,
      ) ||
      BOOKING.closedWeekdays.includes(new Date(input.date).getUTCDay()) ||
      stamp(slot) <= Date.now() ||
      stamp(slot) > Date.now() + 30 * 86400000
    )
      return error("زمان معتبر نیست.");
    if (sql.prepare("SELECT 1 FROM tickets WHERE slot=?").get(slot))
      return error("این ساعت رزرو شده است. زمان دیگری انتخاب کنید.");
    if (input.action === "move") {
      sql
        .prepare(
          "UPDATE tickets SET slot=?,moves=moves+1 WHERE id=? AND secret=?",
        )
        .run(slot, id, secret);
      return Response.json({ id });
    }
    details = [service.title, "پرداخت آزمایشی", input.note]
      .filter(Boolean)
      .join("\n");
  }
  if (
    !sql
      .prepare(
        "INSERT OR IGNORE INTO tickets(id,kind,name,phone,details,status,slot,created,note,secret) VALUES(?,?,?,?,?,'جدید',?,?,'',?)",
      )
      .run(
        id,
        input.kind,
        input.name,
        input.phone,
        details,
        slot,
        Date.now(),
        secret,
      ).changes
  )
    return error("ثبت انجام نشد. دوباره تلاش کنید.");
  return Response.json({ id });
}

// A device can refresh only its own reservations. Tracking codes alone grant no access.
export async function PATCH(req: Request) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length")) > 64000
  )
    return error("درخواست نامعتبر");
  const result = z
    .array(z.uuid())
    .max(500)
    .safeParse(await req.json().catch(() => null));
  if (!result.success) return error("درخواست نامعتبر");
  const statement = db().prepare(
    "SELECT status FROM tickets WHERE secret=? AND kind='bookings'",
  );
  return Response.json(
    result.data.filter((secret) => statement.get(secret)?.status === "لغو شد"),
  );
}
