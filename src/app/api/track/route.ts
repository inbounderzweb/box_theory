import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { checkRateLimit } from "@/lib/rate-limit";
import { PageView } from "@/models/PageView";

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|curl|wget/i;

/** Records one public page view. Called by the PageTracker on the public site only. */
export async function POST(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!ua || BOT.test(ua)) return new NextResponse(null, { status: 204 });
  if (!checkRateLimit(`track:${ip}`, { limit: 120, windowMs: 60_000 }).allowed) return new NextResponse(null, { status: 204 });

  const body = (await request.json().catch(() => null)) as { path?: unknown; referrer?: unknown } | null;
  const path = typeof body?.path === "string" && body.path.startsWith("/") && !body.path.startsWith("/admin") ? body.path.split("?")[0].slice(0, 300) : null;
  if (!path) return new NextResponse(null, { status: 204 });

  let referrer = "Direct";
  if (typeof body?.referrer === "string" && body.referrer) {
    try {
      const host = new URL(body.referrer).hostname.replace(/^www\./, "");
      if (host !== request.nextUrl.hostname.replace(/^www\./, "")) referrer = host.slice(0, 120);
    } catch {}
  }

  const day = new Date().toISOString().slice(0, 10);
  const visitorId = createHash("sha256").update(`${day}|${ip}|${ua}`).digest("hex").slice(0, 32);
  const device = /ipad|tablet/i.test(ua) ? "tablet" : /mobi|android|iphone/i.test(ua) ? "mobile" : "desktop";

  try {
    await connectToDatabase();
    await PageView.create({ path, visitorId, device, referrer });
  } catch (error) {
    console.error("Page view tracking failed:", error);
  }
  return new NextResponse(null, { status: 204 });
}
