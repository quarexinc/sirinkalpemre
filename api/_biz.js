// Emre & Şirin ortak sayfası: kimlik linkleri ve varsayılan ayarlar.
import crypto from "node:crypto";

export const ROLES = ["him", "her"];
export const other = r => (r === "him" ? "her" : "him");

const secret = () => process.env.COUPLE_SECRET || process.env.ADMIN_PASSWORD || "";

// Her kişinin kendine ait gizli link kodu: /s/<kod>
export function codeFor(role) {
  const s = secret();
  if (!s) return null;
  return role[0] + crypto.createHmac("sha256", s).update("biz-link:" + role).digest("base64url").slice(0, 15);
}

export function roleFromCode(code) {
  if (typeof code !== "string" || code.length < 8) return null;
  for (const r of ROLES) {
    const real = codeFor(r);
    if (real && real.length === code.length && crypto.timingSafeEqual(Buffer.from(real), Buffer.from(code))) return r;
  }
  return null;
}

export const STATUSES = {
  musait: ["💬", "Müsait"],
  uyuyor: ["😴", "Uyuyor"],
  dusta: ["🚿", "Duşta"],
  oyun: ["🎮", "Oyun oynuyor"],
  yazilim: ["💻", "Yazılım yazıyor"],
  okulda: ["🏫", "Okulda"],
  ders: ["📚", "Ders çalışıyor"],
  yemek: ["🍽️", "Yemek yiyor"],
  disarida: ["🚶", "Dışarıda"],
  mesgul: ["⛔", "Meşgul"]
};

export const DEFAULT_CFG = {
  herName: "Şirin",
  hisName: "Emre",
  greet: "Selam Şirin",
  sub: "Emre'nin sana bir mesajı var",
  nextBtn: "Geç",
  notes: [
    "Seninle konuştuğum her an, günümün en güzel kısmı oluyor.",
    "Bunu sana uzun zamandır söylemek istiyordum, sadece doğru anı bekliyordum."
  ],
  noteBtn: "Devam",
  readyText: "Mesajı görmeye hazır mısın?",
  readyBtn: "Hazırım",
  question: "Benimle çıkar mısın?",
  yes: "Evet",
  no: "Hayır",
  teases: ["Emin misin?", "Bir daha düşün", "Yanlış butona basıyorsun", "Bu buton çalışmıyor", "Hayır diye bir seçenek yok", "Pes et artık"],
  yayTitle: "Yaşasın!",
  yayText: "Beni dünyanın en mutlu insanı yaptın.",
  okBtn: "Tamam",
  songUrl: "",
  songName: ""
};

export const TEXT_KEYS = ["herName", "hisName", "greet", "sub", "nextBtn", "noteBtn", "readyText", "readyBtn", "question", "yes", "no", "yayTitle", "yayText", "okBtn", "songUrl", "songName"];

// İlk sürümdeki emojili varsayılan yazıları yeni sade hallerine çevirir
const OLD = { "Selam Şirin 👋": "Selam Şirin", "Yaşasın! 💖": "Yaşasın!", "Emin misin? 🥺": "Emin misin?",
  "Bu buton çalışmıyor 😄": "Bu buton çalışmıyor", "Hayır yok": "Hayır diye bir seçenek yok", "Pes et artık 💕": "Pes et artık" };
const modern = v => (typeof v === "string" && OLD[v]) || v;

export function cleanCfg(input = {}) {
  input = { ...input, greet: modern(input.greet), yayTitle: modern(input.yayTitle), teases: Array.isArray(input.teases) ? input.teases.map(modern) : input.teases };
  const c = { ...DEFAULT_CFG };
  for (const k of TEXT_KEYS) if (typeof input[k] === "string") c[k] = input[k].slice(0, k === "yayText" ? 600 : 300);
  if (Array.isArray(input.teases)) c.teases = input.teases.filter(t => typeof t === "string" && t.trim()).map(t => t.slice(0, 80)).slice(0, 20);
  if (Array.isArray(input.notes)) c.notes = input.notes.filter(t => typeof t === "string" && t.trim()).map(t => t.trim().slice(0, 400)).slice(0, 10);
  if (c.songUrl && !/^https:\/\//.test(c.songUrl)) c.songUrl = "";
  return c;
}
