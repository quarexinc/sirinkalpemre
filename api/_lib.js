// Ortak yardımcılar: depolama (Vercel Blob), admin girişi, doğrulama.
import { put, head, list, del } from "@vercel/blob";
import crypto from "node:crypto";

export const RESERVED = new Set(["admin", "api", "assets", "sites", "qr", "s", "couple", "index", "robots", "favicon"]);
export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/;

export const validSlug = s => typeof s === "string" && SLUG_RE.test(s) && !RESERVED.has(s);

/* ---------- Yanıt yardımcıları ---------- */
export function send(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  res.end(JSON.stringify(data));
}
export const fail = (res, status, message) => send(res, status, { error: message });

export function body(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") { try { return JSON.parse(req.body); } catch { return {}; } }
  return {};
}

/* ---------- Admin girişi ---------- */
const adminSecret = () => process.env.ADMIN_PASSWORD || "";

function hmac(key, text) {
  return crypto.createHmac("sha256", key).update(text).digest("base64url");
}

export function checkPassword(given) {
  const real = adminSecret();
  if (!real || typeof given !== "string") return false;
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

export function makeToken(hours = 12) {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + hours * 3600e3 })).toString("base64url");
  return `${payload}.${hmac(adminSecret(), payload)}`;
}

export function isAdmin(req) {
  const h = req.headers["authorization"] || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !adminSecret()) return false;
  const expected = hmac(adminSecret(), payload);
  if (expected.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return false;
  try { return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now(); } catch { return false; }
}

export function requireAdmin(req, res) {
  if (!process.env.ADMIN_PASSWORD) { fail(res, 500, "ADMIN_PASSWORD ayarlanmamış."); return false; }
  if (!isAdmin(req)) { fail(res, 401, "Oturum süresi doldu, tekrar giriş yap."); return false; }
  return true;
}

/* ---------- Depolama ---------- */
// Site ayarları tahmin edilemeyen bir yolda tutulur: sites/<slug>/config-<gizli>.json
const storeKey = () => process.env.BLOB_READ_WRITE_TOKEN || "local";
const configPath = slug => `sites/${slug}/config-${hmac(storeKey(), "cfg:" + slug).slice(0, 20)}.json`;

export async function readConfig(slug) {
  let meta;
  try { meta = await head(configPath(slug)); } catch { return null; }
  const r = await fetch(`${meta.url}?v=${new Date(meta.uploadedAt).getTime()}`, { cache: "no-store" });
  if (!r.ok) return null;
  return r.json();
}

export async function writeConfig(slug, config) {
  await put(configPath(slug), JSON.stringify(config), {
    access: "public", addRandomSuffix: false, allowOverwrite: true,
    contentType: "application/json", cacheControlMaxAge: 60
  });
}

async function listAll(prefix) {
  const out = []; let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    out.push(...r.blobs); cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

export async function listSites() {
  const blobs = await listAll("sites/");
  return blobs
    .filter(b => /^sites\/[a-z0-9-]+\/config-[A-Za-z0-9_-]+\.json$/.test(b.pathname))
    .map(b => ({ slug: b.pathname.split("/")[1], updatedAt: b.uploadedAt, url: b.url }));
}

export async function deleteSite(slug) {
  const blobs = [...await listAll(`sites/${slug}/`), ...await listAll(`events/${slug}/`)];
  for (let i = 0; i < blobs.length; i += 500) await del(blobs.slice(i, i + 500).map(b => b.url));
  return blobs.length;
}

export async function uploadPhoto(slug, buffer, contentType) {
  const ext = contentType === "image/png" ? "png" : contentType === "image/webp" ? "webp" : "jpg";
  const blob = await put(`sites/${slug}/photos/p.${ext}`, buffer, {
    access: "public", addRandomSuffix: true, contentType
  });
  return blob.url;
}

/* ---------- Olaylar (sevgilinin yaptıkları ve mesajları) ---------- */
export const EVENT_TYPES = new Set([
  "open", "unlock", "wrong_pin", "envelope", "yes", "quiz", "coupon", "dream", "meter", "scratch", "reply", "final"
]);

export async function addEvent(slug, type, data) {
  const ts = Date.now();
  await put(`events/${slug}/${ts}-${type}.json`, JSON.stringify({ ts, type, data }), {
    access: "public", addRandomSuffix: true, contentType: "application/json"
  });
}

export async function listEvents(slug, max = 300) {
  const all = (await listAll(`events/${slug}/`)).sort((a, b) => b.pathname.localeCompare(a.pathname));
  const blobs = all.slice(0, max);
  const items = await Promise.all(blobs.map(async b => {
    try { const r = await fetch(b.url); return r.ok ? await r.json() : null; } catch { return null; }
  }));
  return { total: all.length, items: items.filter(Boolean) };
}

export async function clearEvents(slug) {
  const blobs = await listAll(`events/${slug}/`);
  for (let i = 0; i < blobs.length; i += 500) await del(blobs.slice(i, i + 500).map(b => b.url));
}

/* ---------- Ayar temizliği ---------- */
// Sevgiliye giden ayardan PIN'i çıkarır.
export function publicConfig(config) {
  const { pin, ...rest } = config;
  return rest;
}

export function lockedMeta(config) {
  return {
    locked: true,
    theme: config.theme, pageTitle: config.pageTitle, lockTitle: config.lockTitle,
    pinHint: config.pinHint || "", pinLength: String(config.pin).length
  };
}

export const sleep = ms => new Promise(r => setTimeout(r, ms));
