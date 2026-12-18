// Ortak sayfa API'si. Kimlik, linkteki gizli koddan anlaşılır (?k= veya gövdede k).
// GET  /api/biz?k=..&v=<sürüm>&ping=1   → değişiklik varsa tüm durum, yoksa sadece aktiflik
// POST /api/biz {k, action, ...}        → durum, şarj, sevgi, konum, mesaj, kalp, cevap, görüldü
import { pipeline, hash, NoDatabase } from "./_redis.js";
import { roleFromCode, other, STATUSES, DEFAULT_CFG, cleanCfg } from "./_biz.js";

const K = {
  ver: "biz:ver", cfg: "biz:cfg", msgs: "biz:msgs", answer: "biz:answer", opened: "biz:opened",
  st: r => `biz:st:${r}`, seen: r => `biz:seen:${r}`, hearts: r => `biz:hearts:${r}`, read: r => `biz:read:${r}`
};

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  res.end(JSON.stringify(data));
}
const body = req => (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) ? req.body
  : (() => { try { return JSON.parse(String(req.body || "{}")); } catch { return {}; } })();
const parse = s => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
const num = v => (v == null ? null : Number(v));

function stateOut(h) {
  return {
    status: h.status || "", statusText: h.statusText || "", statusAt: num(h.statusAt),
    battery: h.battery != null ? Number(h.battery) : null, charging: h.charging === "1", batteryAt: num(h.batteryAt), batteryAuto: h.batteryAuto === "1",
    love: h.love != null ? Number(h.love) : null, loc: parse(h.loc)
  };
}

async function full(role, ping) {
  const now = Date.now();
  const cmds = [];
  if (ping) cmds.push(["SET", K.seen(role), now]);
  cmds.push(
    ["MGET", K.ver, K.seen("him"), K.seen("her")],
    ["GET", K.cfg], ["HGETALL", K.st("him")], ["HGETALL", K.st("her")],
    ["LRANGE", K.msgs, -150, -1], ["GET", K.answer], ["GET", K.opened],
    ["MGET", K.hearts("him"), K.hearts("her"), K.read("him"), K.read("her")]
  );
  const out = await pipeline(cmds);
  if (ping) out.shift();
  const [[ver, seenHim, seenHer], cfg, stHim, stHer, msgs, answer, opened, [hHim, hHer, rHim, rHer]] = out;
  const c = cleanCfg(parse(cfg) || DEFAULT_CFG);
  return {
    v: Number(ver || 0), me: role, now,
    cfg: c,
    seen: { him: num(seenHim), her: num(seenHer) },
    state: { him: stateOut(hash(stHim)), her: stateOut(hash(stHer)) },
    msgs: (msgs || []).map(parse).filter(Boolean),
    answer: parse(answer), opened: num(opened),
    hearts: { him: Number(hHim || 0), her: Number(hHer || 0) },
    read: { him: Number(rHim || 0), her: Number(rHer || 0) }
  };
}

const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const q = req.query || {};
      const role = roleFromCode(String(q.k || ""));
      if (!role) return send(res, 404, { error: "Bu link geçersiz." });
      const ping = q.ping === "1";
      const known = q.v != null && q.v !== "" ? Number(q.v) : null;
      if (known != null) {
        const cmds = [];
        if (ping) cmds.push(["SET", K.seen(role), Date.now()]);
        cmds.push(["MGET", K.ver, K.seen("him"), K.seen("her")]);
        const out = await pipeline(cmds);
        const [ver, sh, se] = out[out.length - 1];
        if (Number(ver || 0) === known) return send(res, 200, { v: known, same: true, now: Date.now(), seen: { him: num(sh), her: num(se) } });
      }
      return send(res, 200, await full(role, ping));
    }

    if (req.method !== "POST") { res.setHeader("Allow", "GET, POST"); return send(res, 405, { error: "İzin verilmeyen yöntem" }); }

    const b = body(req);
    const role = roleFromCode(String(b.k || ""));
    if (!role) return send(res, 404, { error: "Bu link geçersiz." });
    const now = Date.now();
    const st = K.st(role);
    let cmds = [];

    switch (b.action) {
      case "status": {
        const key = String(b.status || "");
        const text = String(b.text || "").trim().slice(0, 40);
        if (!STATUSES[key] && !(key === "ozel" && text)) return send(res, 400, { error: "Geçersiz durum" });
        cmds.push(["HSET", st, "status", key, "statusText", key === "ozel" ? text : "", "statusAt", now]);
        break;
      }
      case "battery": {
        const lvl = Math.round(Number(b.level));
        if (!(lvl >= 0 && lvl <= 100)) return send(res, 400, { error: "Şarj 0 ile 100 arasında olmalı" });
        cmds.push(["HSET", st, "battery", lvl, "charging", b.charging ? "1" : "0", "batteryAt", now, "batteryAuto", b.auto ? "1" : "0"]);
        break;
      }
      case "love": {
        const v = Math.round(Number(b.value));
        if (!(v >= 0 && v <= 100)) return send(res, 400, { error: "Geçersiz değer" });
        cmds.push(["HSET", st, "love", v]);
        break;
      }
      case "location": {
        if (b.off) { cmds.push(["HDEL", st, "loc"]); break; }
        const lat = Number(b.lat), lng = Number(b.lng), acc = Math.round(Number(b.acc) || 0);
        if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) return send(res, 400, { error: "Geçersiz konum" });
        cmds.push(["HSET", st, "loc", JSON.stringify({ lat: +lat.toFixed(5), lng: +lng.toFixed(5), acc, at: now })]);
        break;
      }
      case "msg": {
        const text = String(b.text || "").trim().slice(0, 1000);
        if (!text) return send(res, 400, { error: "Mesaj boş" });
        cmds.push(["RPUSH", K.msgs, JSON.stringify({ id: rid(), from: role, type: "msg", text, ts: now })], ["LTRIM", K.msgs, -500, -1]);
        break;
      }
      case "heart": {
        cmds.push(["RPUSH", K.msgs, JSON.stringify({ id: rid(), from: role, type: "heart", ts: now })], ["LTRIM", K.msgs, -500, -1], ["INCR", K.hearts(role)]);
        break;
      }
      case "read": {
        cmds.push(["SET", K.read(role), Math.min(now, Number(b.upTo) || now)]);
        break;
      }
      case "opened": {
        if (role !== "her") return send(res, 200, { ok: true });
        // İlk açılışı kaydet; sürümü sadece ilk seferde artırmak için NX kullan
        const [set] = await pipeline([["SET", K.opened, now, "NX"], ["SET", K.seen(role), now]]);
        if (set) await pipeline([["INCR", K.ver]]);
        return send(res, 200, { ok: true });
      }
      case "answer": {
        if (role !== "her") return send(res, 403, { error: "Bu cevabı sadece o verebilir 🙂" });
        const noTries = Math.max(0, Math.min(999, Math.round(Number(b.noTries) || 0)));
        cmds.push(["SET", K.answer, JSON.stringify({ answer: "yes", at: now, noTries })],
          ["RPUSH", K.msgs, JSON.stringify({ id: rid(), from: "her", type: "yes", ts: now, noTries })]);
        break;
      }
      default:
        return send(res, 400, { error: "Bilinmeyen işlem" });
    }

    cmds.push(["SET", K.seen(role), now], ["INCR", K.ver]);
    await pipeline(cmds);
    return send(res, 200, { ok: true });
  } catch (e) {
    if (e instanceof NoDatabase) return send(res, 503, { error: "Veritabanı henüz bağlanmadı." });
    console.error(e);
    return send(res, 500, { error: "Sunucu hatası" });
  }
}
