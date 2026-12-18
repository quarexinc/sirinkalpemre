// Admin: Şirin sayfasının ayarları.
// GET  /api/admin/biz                      → ayarlar, linkler, cevap durumu
// POST /api/admin/biz {cfg}                → ayarları kaydet
// POST /api/admin/biz?action=reset         → teklif cevabını sıfırla (akış baştan oynar)
// POST /api/admin/biz?action=clear         → tüm mesajları ve kalpleri sil
// POST /api/admin/biz?action=audio&ct=...  → ham mp3 gövdesi, Blob'a yükler, URL döner
import { put } from "@vercel/blob";
import { send, fail, body, requireAdmin } from "../_lib.js";
import { pipeline, redisReady, NoDatabase } from "../_redis.js";
import { codeFor, cleanCfg, DEFAULT_CFG } from "../_biz.js";

const AUDIO = new Set(["audio/mpeg", "audio/mp3", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/ogg", "audio/wav", "audio/x-wav", "audio/webm"]);

async function rawBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string") return Buffer.from(req.body, "binary");
  const chunks = []; for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks);
}

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  const q = req.query || {};
  try {
    if (req.method === "GET") {
      const links = { him: `/s/${codeFor("him")}`, her: `/s/${codeFor("her")}` };
      if (!redisReady()) return send(res, 200, { dbOk: false, cfg: DEFAULT_CFG, links });
      const [cfg, answer, opened, ver] = await pipeline([["GET", "biz:cfg"], ["GET", "biz:answer"], ["GET", "biz:opened"], ["GET", "biz:ver"]]);
      return send(res, 200, {
        dbOk: true, links, ver: Number(ver || 0),
        cfg: cleanCfg(cfg ? JSON.parse(cfg) : DEFAULT_CFG),
        answer: answer ? JSON.parse(answer) : null, opened: opened ? Number(opened) : null
      });
    }
    if (req.method !== "POST") { res.setHeader("Allow", "GET, POST"); return fail(res, 405, "İzin verilmeyen yöntem"); }

    if (q.action === "audio") {
      const ct = String(q.ct || "audio/mpeg");
      if (!AUDIO.has(ct)) return fail(res, 400, "Sadece ses dosyası (mp3, m4a, ogg, wav) yüklenebilir.");
      const buf = await rawBody(req);
      if (!buf.length) return fail(res, 400, "Dosya boş");
      const ext = { "audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac", "audio/ogg": "ogg", "audio/wav": "wav", "audio/x-wav": "wav", "audio/webm": "webm" }[ct];
      const blob = await put(`biz/song.${ext}`, buf, { access: "public", addRandomSuffix: true, contentType: ct });
      return send(res, 200, { url: blob.url });
    }

    if (q.action === "reset") { await pipeline([["DEL", "biz:answer", "biz:opened"], ["INCR", "biz:ver"]]); return send(res, 200, { ok: true }); }
    if (q.action === "clear") { await pipeline([["DEL", "biz:msgs", "biz:hearts:him", "biz:hearts:her", "biz:read:him", "biz:read:her"], ["INCR", "biz:ver"]]); return send(res, 200, { ok: true }); }

    const b = body(req);
    const cfg = cleanCfg(b.cfg || {});
    await pipeline([["SET", "biz:cfg", JSON.stringify(cfg)], ["INCR", "biz:ver"]]);
    return send(res, 200, { ok: true, cfg });
  } catch (e) {
    if (e instanceof NoDatabase) return fail(res, 503, "Veritabanı henüz bağlanmadı. Vercel → Storage → Upstash Redis'i projeye bağla.");
    console.error(e);
    return fail(res, 500, "Sunucu hatası: " + (e?.message || ""));
  }
}
