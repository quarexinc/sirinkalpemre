// Sevgilinin açtığı sayfa için ayarlar.
// GET  /api/site?slug=x        → şifre yoksa tüm ayarlar, varsa sadece kilit ekranı bilgisi
// POST /api/site {slug, pin}   → şifre doğruysa tüm ayarlar
import { send, fail, body, validSlug, readConfig, publicConfig, lockedMeta, addEvent, sleep } from "./_lib.js";

export default async function handler(req, res) {
  const slug = String((req.method === "POST" ? body(req).slug : req.query.slug) || "").toLowerCase();
  if (!validSlug(slug)) return fail(res, 404, "Bulunamadı");

  let config;
  try { config = await readConfig(slug); } catch (e) { console.error(e); return fail(res, 500, "Sunucu hatası"); }
  if (!config) return fail(res, 404, "Bulunamadı");

  const hasPin = config.pin != null && String(config.pin) !== "";

  if (req.method === "GET") {
    return send(res, 200, hasPin ? lockedMeta(config) : { locked: false, config: publicConfig(config) });
  }

  if (req.method === "POST") {
    if (!hasPin) return send(res, 200, { locked: false, config: publicConfig(config) });
    const pin = String(body(req).pin ?? "");
    if (pin !== String(config.pin)) {
      await sleep(700); // tahmin denemelerini yavaşlat
      addEvent(slug, "wrong_pin", {}).catch(() => {});
      return fail(res, 401, "Şifre yanlış");
    }
    return send(res, 200, { locked: false, config: publicConfig(config) });
  }

  res.setHeader("Allow", "GET, POST");
  return fail(res, 405, "İzin verilmeyen yöntem");
}
