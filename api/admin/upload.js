// Admin: fotoğraf yükleme. Tarayıcı fotoğrafı küçültüp base64 olarak gönderir.
import { send, fail, body, requireAdmin, validSlug, uploadPhoto } from "../_lib.js";

const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return fail(res, 405, "İzin verilmeyen yöntem"); }
  if (!requireAdmin(req, res)) return;
  const b = body(req);
  const slug = String(b.slug || "").toLowerCase();
  if (!validSlug(slug)) return fail(res, 400, "Önce geçerli bir site adresi gir.");
  if (!TYPES.has(b.contentType)) return fail(res, 400, "Sadece JPG, PNG veya WEBP yüklenebilir.");
  const buf = Buffer.from(String(b.data || ""), "base64");
  if (!buf.length) return fail(res, 400, "Dosya boş");
  if (buf.length > 3_500_000) return fail(res, 413, "Fotoğraf çok büyük");
  try {
    const url = await uploadPhoto(slug, buf, b.contentType);
    return send(res, 200, { url });
  } catch (e) {
    console.error(e);
    return fail(res, 500, "Yüklenemedi: " + (e?.message || ""));
  }
}
