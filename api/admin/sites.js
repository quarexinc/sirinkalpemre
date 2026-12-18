// Admin: siteleri listele, getir, kaydet, sil; mesajları oku/temizle.
// GET    /api/admin/sites                 → tüm siteler
// GET    /api/admin/sites?slug=x          → site ayarları + mesajlar
// POST   /api/admin/sites {slug, config, isNew}
// DELETE /api/admin/sites?slug=x          → siteyi ve fotoğraflarını sil
// DELETE /api/admin/sites?slug=x&events=1 → sadece mesajları temizle
import {
  send, fail, body, requireAdmin, validSlug, readConfig, writeConfig,
  listSites, deleteSite, listEvents, clearEvents
} from "../_lib.js";

export default async function handler(req, res) {
  if (!requireAdmin(req, res)) return;
  const q = req.query || {};
  try {
    if (req.method === "GET" && !q.slug) {
      const sites = await listSites();
      const detailed = await Promise.all(sites.map(async s => {
        let cfg = null;
        try { const r = await fetch(`${s.url}?v=${new Date(s.updatedAt).getTime()}`, { cache: "no-store" }); if (r.ok) cfg = await r.json(); } catch {}
        let ev = { total: 0, items: [] };
        try { ev = await listEvents(s.slug, 1); } catch {}
        return {
          slug: s.slug, updatedAt: s.updatedAt,
          to: cfg?.to || "", from: cfg?.from || "", theme: cfg?.theme || "romantik",
          events: ev.total, lastEvent: ev.items[0] || null
        };
      }));
      detailed.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
      return send(res, 200, { sites: detailed });
    }

    if (req.method === "GET") {
      const slug = String(q.slug).toLowerCase();
      if (!validSlug(slug)) return fail(res, 400, "Geçersiz adres");
      const config = await readConfig(slug);
      if (!config) return fail(res, 404, "Site bulunamadı");
      const events = await listEvents(slug);
      return send(res, 200, { slug, config, events });
    }

    if (req.method === "POST") {
      const b = body(req);
      const slug = String(b.slug || "").toLowerCase();
      if (!validSlug(slug)) return fail(res, 400, "Adres sadece küçük harf, rakam ve tire içerebilir (admin, api gibi adresler ayrılmış).");
      if (!b.config || typeof b.config !== "object" || Array.isArray(b.config)) return fail(res, 400, "Ayarlar eksik");
      if (JSON.stringify(b.config).length > 400_000) return fail(res, 413, "Ayarlar çok büyük");
      if (b.isNew && await readConfig(slug)) return fail(res, 409, "Bu adres zaten kullanılıyor, başka bir adres seç.");
      if (b.config.pin != null && b.config.pin !== "" && !/^\d{2,8}$/.test(String(b.config.pin))) return fail(res, 400, "Şifre 2–8 haneli rakam olmalı.");
      await writeConfig(slug, b.config);
      return send(res, 200, { ok: true, slug });
    }

    if (req.method === "DELETE") {
      const slug = String(q.slug || "").toLowerCase();
      if (!validSlug(slug)) return fail(res, 400, "Geçersiz adres");
      if (q.events) { await clearEvents(slug); return send(res, 200, { ok: true }); }
      const n = await deleteSite(slug);
      return send(res, 200, { ok: true, deleted: n });
    }

    res.setHeader("Allow", "GET, POST, DELETE");
    return fail(res, 405, "İzin verilmeyen yöntem");
  } catch (e) {
    console.error(e);
    return fail(res, 500, "Sunucu hatası: " + (e?.message || "bilinmiyor"));
  }
}
