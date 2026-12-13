import { catalog, db } from "@/lib/database";
export async function GET(
  _req: Request,
  { params }: RouteContext<"/api/photos/[id]">,
) {
  const { id } = await params;
  if (!catalog().gallery.some((g) => g.photo === "/api/photos/" + id))
    return new Response(null, { status: 404 });
  const row = db().prepare("SELECT content FROM photos WHERE id=?").get(id);
  if (!row) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(row.content as Uint8Array), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
