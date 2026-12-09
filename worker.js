// Cloudflare Worker: پراکسی امن برای Direction API نشان
// متغیرها (Settings → Variables and Secrets):
//   NESHAN_KEY      (Secret)  کلید سرویس نشان
//   ALLOWED_ORIGIN  (Text)    آدرس سایت شما، مثلاً https://shekar-traffic.pages.dev  (چند آدرس با کاما)

const PARAMS = ["type", "origin", "destination", "alternative", "waypoints", "avoidTrafficZone", "avoidOddEvenZone", "bearing"];
const COORD = /^-?\d{1,3}(\.\d+)?,-?\d{1,3}(\.\d+)?$/;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGIN || "").split(",").map(s => s.trim()).filter(Boolean);
    const originOk = allowed.length === 0 || allowed.includes(origin);
    const cors = {
      "Access-Control-Allow-Origin": allowed.length === 0 ? "*" : (originOk ? origin : allowed[0]),
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "*",
      "Vary": "Origin"
    };
    const json = (obj, status) => new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "GET") return json({ message: "method not allowed" }, 405);
    if (!originOk) return json({ message: "origin not allowed" }, 403);
    if (!env.NESHAN_KEY) return json({ message: "NESHAN_KEY is not set" }, 500);

    // فقط پارامترهای مجاز و با قالب درست به نشان فرستاده می‌شود
    const incoming = new URL(request.url).searchParams;
    const out = new URLSearchParams();
    for (const k of PARAMS) {
      const v = incoming.get(k);
      if (v !== null) out.set(k, v);
    }
    if (!COORD.test(out.get("origin") || "") || !COORD.test(out.get("destination") || "")) {
      return json({ message: "invalid coordinates" }, 400);
    }

    const upstream = await fetch("https://api.neshan.org/v4/direction?" + out.toString(), {
      headers: { "Api-Key": env.NESHAN_KEY }
    });
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
    });
  }
};
