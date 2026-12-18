// Sevgilinin sayfada yaptıkları (açtı, evet dedi, cevap yazdı…) buraya kaydedilir.
import { send, fail, body, validSlug, readConfig, addEvent, EVENT_TYPES } from "./_lib.js";

const clip = (v, n) => typeof v === "string" ? v.slice(0, n) : v;

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return fail(res, 405, "İzin verilmeyen yöntem"); }
  const b = body(req);
  const slug = String(b.slug || "").toLowerCase();
  const type = String(b.type || "");
  if (!validSlug(slug) || !EVENT_TYPES.has(type) || type === "wrong_pin") return fail(res, 400, "Geçersiz istek");

  // Sadece var olan siteler için kayıt al
  let config;
  try { config = await readConfig(slug); } catch { config = null; }
  if (!config) return fail(res, 404, "Bulunamadı");

  // Veriyi küçük ve düz tut
  const data = {};
  const src = b.data && typeof b.data === "object" ? b.data : {};
  for (const [k, v] of Object.entries(src).slice(0, 8)) {
    if (["string", "number", "boolean"].includes(typeof v)) data[String(k).slice(0, 24)] = clip(v, type === "reply" ? 2000 : 200);
  }
  if (type === "reply" && !String(data.text || "").trim()) return fail(res, 400, "Mesaj boş");

  try { await addEvent(slug, type, data); } catch (e) { console.error(e); return fail(res, 500, "Kaydedilemedi"); }
  return send(res, 200, { ok: true });
}
