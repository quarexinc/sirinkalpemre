/* Emre & Şirin – çıkma teklifi ve ortak sayfa */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = ms => new Promise(r => setTimeout(r, reduced ? Math.min(ms, 30) : ms));
  const code = decodeURIComponent(location.pathname.split("/")[2] || "");
  const ls = {
    get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  /* ================= İkonlar (çizgi ikon seti) ================= */
  const HEART = "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z";
  const ICONS = {
    heart: `<path d="${HEART}"/>`,
    "heart-fill": { fill: true, d: `<path d="${HEART}"/>` },
    chat: `<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>`,
    pin: `<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>`,
    user: `<circle cx="12" cy="8" r="4.2"/><path d="M4 21a8 8 0 0 1 16 0"/>`,
    music: `<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>`,
    send: `<path d="M14.54 21.69a.5.5 0 0 0 .94-.02l6.5-19a.5.5 0 0 0-.64-.64l-19 6.5a.5.5 0 0 0-.02.94l7.93 3.18a2 2 0 0 1 1.11 1.11z"/><path d="m21.85 2.15-10.94 10.94"/>`,
    zap: { fill: true, d: `<path d="M13.2 2.2a.5.5 0 0 1 .86.46L12.1 9h7.4a1 1 0 0 1 .78 1.63l-9.48 11.17a.5.5 0 0 1-.86-.46L11.9 15H4.5a1 1 0 0 1-.78-1.63z"/>` },
    moon: `<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>`,
    shower: `<path d="m4 4 2.5 2.5"/><path d="M13.5 6.5a4.95 4.95 0 0 0-7 7"/><path d="M15 5 5 15"/><path d="M14 17v.01"/><path d="M10 16v.01"/><path d="M13 13v.01"/><path d="M16 10v.01"/><path d="M11 20v.01"/><path d="M17 14v.01"/><path d="M20 11v.01"/>`,
    game: `<path d="M6 11h4"/><path d="M8 9v4"/><path d="M15 12h.01"/><path d="M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.98 3.59C2.6 9.42 2 14.46 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.41-1.41A2 2 0 0 1 9.83 16h4.34a2 2 0 0 1 1.41.59L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.55-.6-6.58-.69-7.26A4 4 0 0 0 17.32 5z"/>`,
    code: `<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>`,
    cap: `<path d="M21.42 10.92a1 1 0 0 0-.02-1.84L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.83l8.57 3.91a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>`,
    book: `<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>`,
    food: `<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>`,
    walk: `<circle cx="13" cy="4" r="2"/><path d="m7.5 21 2.5-6 3 2.5V22"/><path d="M10 15 11.5 8l3 2.5 3 .5"/><path d="M11.5 8 8 10l-1.5 3"/>`,
    smile: `<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01"/><path d="M15 9h.01"/>`,
    ban: `<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>`,
    pencil: `<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>`,
    checks: `<path d="M18 6 7 17l-5-5"/><path d="m22 10-7.5 7.5L13 16"/>`,
    sparkles: `<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.14-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.14a.5.5 0 0 1 .96 0L14.06 8.5a2 2 0 0 0 1.44 1.44l6.14 1.58a.5.5 0 0 1 0 .96L15.5 14.06a2 2 0 0 0-1.44 1.44l-1.58 6.14a.5.5 0 0 1-.96 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/>`,
    arrow: `<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`,
    nav: `<path d="M3 11 22 2l-9 19-2-8z"/>`,
    eye: `<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>`,
    share: `<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>`,
    plus: `<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8"/><path d="M8 12h8"/>`,
    x: `<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`,
    ring: `<circle cx="12" cy="15" r="6"/><path d="m9 6 3 3 3-3-1.5-3h-3z"/>`,
    quote: { fill: true, d: `<path d="M4.58 17.32C3.55 16.23 3 15 3 13.01c0-3.5 2.46-6.64 6.03-8.19l.9 1.38c-3.34 1.8-3.99 4.15-4.25 5.62.54-.28 1.24-.38 1.93-.31 1.8.17 3.22 1.65 3.22 3.49a3.5 3.5 0 0 1-3.5 3.5 3.87 3.87 0 0 1-2.75-1.18zm10 0C13.55 16.23 13 15 13 13.01c0-3.5 2.46-6.64 6.03-8.19l.9 1.38c-3.34 1.8-3.99 4.15-4.25 5.62.54-.28 1.24-.38 1.93-.31 1.8.17 3.22 1.65 3.22 3.49a3.5 3.5 0 0 1-3.5 3.5 3.87 3.87 0 0 1-2.75-1.18z"/>` },
    mail: `<rect width="20" height="16" x="2" y="4" rx="2.5"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>`,
    wifi: `<path d="M12 20h.01"/><path d="M8.5 16.43a5 5 0 0 1 7 0"/><path d="M5 12.86a10 10 0 0 1 5.17-2.69"/><path d="M19 12.86a10 10 0 0 0-2-1.52"/><path d="M2 8.82a15 15 0 0 1 4.18-2.64"/><path d="M22 8.82a15 15 0 0 0-11.29-3.76"/><path d="m2 2 20 20"/>`
  };
  function icon(name, extra = "") {
    const d = ICONS[name] || ICONS.heart;
    const fill = typeof d === "object";
    const t = document.createElement("template");
    t.innerHTML = `<svg class="i${fill ? " fill" : ""}${extra ? " " + extra : ""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${fill ? d.d : d}</svg>`;
    return t.content.firstChild;
  }
  const hydrateIcons = (root = document) => $$("[data-icon]", root).forEach(n => { if (!n.querySelector("svg")) n.replaceChildren(icon(n.dataset.icon)); });

  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid.nodeType ? kid : document.createTextNode(kid));
    return n;
  };

  const STATUSES = [
    ["musait", "smile", "Müsait"], ["uyuyor", "moon", "Uyuyor"], ["dusta", "shower", "Duşta"], ["oyun", "game", "Oyun oynuyor"],
    ["yazilim", "code", "Yazılım yazıyor"], ["okulda", "cap", "Okulda"], ["ders", "book", "Ders çalışıyor"],
    ["yemek", "food", "Yemek yiyor"], ["disarida", "walk", "Dışarıda"], ["mesgul", "ban", "Meşgul"]
  ];

  /* ================= Efektler: arka plan kalpleri, patlama, konfeti ================= */
  const heartPath = new Path2D(HEART);
  const FX = (() => {
    const bg = $("#bg"), fx = $("#fx"), bctx = bg.getContext("2d"), fctx = fx.getContext("2d");
    let W = 0, H = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      for (const c of [bg, fx]) { c.width = W * dpr; c.height = H * dpr; }
    };
    resize(); addEventListener("resize", resize);

    const drawHeart = (ctx, x, y, size, rot, color, alpha) => {
      ctx.save(); ctx.globalAlpha = Math.max(0, alpha); ctx.translate(x * dpr, y * dpr); ctx.rotate(rot);
      const s = size / 24 * dpr; ctx.scale(s, s); ctx.translate(-12, -12.5);
      ctx.fillStyle = color; ctx.fill(heartPath); ctx.restore();
    };

    // Yavaşça yükselen arka plan kalpleri
    const COLORS = ["#ff9aa9", "#ff5c8a", "#ffb59a", "#ff3d77"];
    const spawnAmb = initial => ({
      x: Math.random() * W, y: initial ? Math.random() * H : H + 30, size: 8 + Math.random() * 18,
      vy: .15 + Math.random() * .35, sway: Math.random() * Math.PI * 2, sw: .4 + Math.random() * .8,
      rot: (Math.random() - .5) * .5, a: .06 + Math.random() * .14, c: COLORS[Math.floor(Math.random() * 4)]
    });
    const amb = Array.from({ length: Math.round(Math.min(22, Math.max(10, innerWidth / 30))) }, () => spawnAmb(true));
    const ambLoop = () => {
      bctx.clearRect(0, 0, bg.width, bg.height);
      for (const h of amb) {
        h.y -= h.vy; h.sway += .01;
        if (h.y < -40) Object.assign(h, spawnAmb(false));
        drawHeart(bctx, h.x + Math.sin(h.sway) * 12 * h.sw, h.y, h.size, h.rot + Math.sin(h.sway) * .15, h.c, h.a);
      }
      requestAnimationFrame(ambLoop);
    };
    if (!reduced) requestAnimationFrame(ambLoop);

    const parts = [];
    let running = false;
    const loop = () => {
      fctx.clearRect(0, 0, fx.width, fx.height);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.life++; p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        const k = p.life / p.max, alpha = k < .08 ? k / .08 : 1 - Math.max(0, (k - .6) / .4);
        if (p.shape === "heart") drawHeart(fctx, p.x, p.y, p.size * (p.grow ? Math.min(1, .4 + k * 2.5) : 1), p.rot, p.c, alpha);
        else {
          fctx.save(); fctx.globalAlpha = Math.max(0, alpha); fctx.translate(p.x * dpr, p.y * dpr); fctx.rotate(p.rot);
          fctx.scale(1, Math.cos(p.life * p.flip)); fctx.fillStyle = p.c;
          fctx.fillRect(-p.size * dpr / 2, -p.size * dpr / 4, p.size * dpr, p.size * dpr / 2); fctx.restore();
        }
        if (p.life >= p.max || p.y > H + 60) parts.splice(i, 1);
      }
      if (parts.length) requestAnimationFrame(loop); else { running = false; fctx.clearRect(0, 0, fx.width, fx.height); }
    };
    const kick = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
    const PAL = ["#ff9aa9", "#ff5c8a", "#ff3d77", "#ffb59a", "#ffd6de", "#ffffff"];

    return {
      burst(x, y, n = 18) {
        if (reduced) return;
        for (let i = 0; i < n; i++) {
          const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.6, v = 3 + Math.random() * 6;
          parts.push({ shape: "heart", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .12, drag: .97, rot: (Math.random() - .5) * .8, vr: (Math.random() - .5) * .08,
            size: 10 + Math.random() * 16, c: PAL[i % 4], life: 0, max: 60 + Math.random() * 40, grow: true });
        }
        kick();
      },
      confetti(n = 140) {
        if (reduced) return;
        for (let i = 0; i < n; i++) {
          const left = i % 2 === 0, x = left ? -10 : W + 10, y = H * (.55 + Math.random() * .3);
          const a = left ? -Math.PI / 3 - Math.random() * .5 : -Math.PI * 2 / 3 + Math.random() * .5, v = 10 + Math.random() * 9;
          const heart = Math.random() < .35;
          parts.push({ shape: heart ? "heart" : "rect", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .22, drag: .985, rot: Math.random() * 6, vr: (Math.random() - .5) * .3,
            flip: .08 + Math.random() * .15, size: heart ? 12 + Math.random() * 12 : 7 + Math.random() * 7, c: PAL[Math.floor(Math.random() * PAL.length)], life: 0, max: 160 + Math.random() * 60 });
        }
        kick();
      },
      rain(n = 40) {
        if (reduced) return;
        for (let i = 0; i < n; i++) {
          parts.push({ shape: "heart", x: Math.random() * W, y: -20 - Math.random() * H * .6, vx: (Math.random() - .5) * .8, vy: 1.5 + Math.random() * 2, g: .03, drag: .995,
            rot: (Math.random() - .5) * .6, vr: (Math.random() - .5) * .03, size: 12 + Math.random() * 20, c: PAL[i % 4], life: 0, max: 260 });
        }
        kick();
      }
    };
  })();

  /* ================= Durum ve API ================= */
  let D = null, ver = null, lastPing = 0, tab = "biz";
  const other = () => (D.me === "him" ? "her" : "him");
  const nameOf = r => (r === "him" ? D.cfg.hisName : D.cfg.herName);

  async function get(force) {
    const ping = Date.now() - lastPing > 40000;
    const qs = new URLSearchParams({ k: code });
    if (!force && ver != null) qs.set("v", ver);
    if (ping) qs.set("ping", "1");
    const r = await fetch(`/api/biz?${qs}`, { cache: "no-store" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || "Bağlantı hatası"); e.status = r.status; throw e; }
    if (ping) lastPing = Date.now();
    return j;
  }
  async function post(action, data = {}) {
    const r = await fetch("/api/biz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ k: code, action, ...data }), keepalive: true });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Gönderilemedi");
    return j;
  }

  function toast(msg, iconName = "heart-fill") {
    const t = $("#toast");
    t.classList.remove("out");
    t.replaceChildren(el("span", { class: "t-ico", "aria-hidden": "true" }, icon(iconName)), el("span", { class: "t-txt", text: msg }));
    t.hidden = false; t.style.animation = "none"; t.offsetWidth; t.style.animation = "";
    clearTimeout(toast.t); clearTimeout(toast.t2);
    toast.t = setTimeout(() => { t.classList.add("out"); toast.t2 = setTimeout(() => { t.hidden = true; t.classList.remove("out"); }, 350); }, 3000);
  }

  /* Sahne geçişi: eski sahne bulanıklaşarak çıkar, yenisi netleşerek gelir */
  async function swap(from, to) {
    if (from && !from.hidden) {
      from.classList.add("leaving"); await sleep(430);
      from.hidden = true; from.classList.remove("leaving");
    }
    to.hidden = false; to.classList.add("entering");
    setTimeout(() => to.classList.remove("entering"), 850);
  }

  /* Şarkı */
  let song = null;
  function ensureSong() {
    if (song || !D?.cfg.songUrl) return song;
    song = new Audio(D.cfg.songUrl); song.preload = "auto";
    const b = $("#musicBtn");
    const sync = () => b.setAttribute("aria-pressed", String(!song.paused));
    song.addEventListener("play", sync); song.addEventListener("pause", sync); song.addEventListener("ended", sync);
    return song;
  }
  $("#musicBtn").addEventListener("click", () => { const s = ensureSong(); if (!s) return; s.paused ? s.play().catch(() => {}) : s.pause(); });

  /* ================= Başlangıç ================= */
  async function boot() {
    hydrateIcons();
    if (!code) return fail("Linkin tamamını açtığından emin ol.");
    try { D = await get(true); ver = D.v; }
    catch (e) {
      return fail(e.status === 404 ? "Bu link geçersiz. Sana gönderilen linkin tamamını aç." :
        e.status === 503 ? "Sayfa henüz hazır değil, biraz sonra tekrar dene." : "İnternet bağlantını kontrol edip sayfayı yenile.");
    }
    document.title = D.me === "her" && !D.answer ? `${D.cfg.hisName} sana bir mesaj gönderdi` : `${D.cfg.hisName} & ${D.cfg.herName}`;
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/couple/sw.js", { scope: "/s/" }).catch(() => {});
    if (D.me === "her" && !D.answer) { post("opened").catch(() => {}); intro(); }
    else { await swap($("#loading"), $("#home")); showHome(); }
  }
  async function fail(msg) { $("#errorText").textContent = msg; await swap($("#loading"), $("#error")); }

  /* ================= 1) Selam ================= */
  async function intro() {
    const s = $("#intro"), g = $("#greet"), text = D.cfg.greet, name = D.cfg.herName;
    g.setAttribute("aria-label", text);
    const nameAt = name ? text.indexOf(name) : -1;
    [...text].forEach((ch, i) => {
      const inName = nameAt >= 0 && i >= nameAt && i < nameAt + name.length;
      const sp = el("span", { class: "ch" + (inName ? " grad" : ""), "aria-hidden": "true", text: ch === " " ? "\u00a0" : ch });
      sp.style.animationDelay = 350 + i * 65 + "ms"; g.append(sp);
    });
    await swap($("#loading"), s);
    await sleep(350 + text.length * 65 + 700);
    // Alt yazı daktilo gibi yazılır
    const sub = $("#subText"), caret = $("#sub .caret");
    for (let i = 1; i <= D.cfg.sub.length; i++) { sub.textContent = D.cfg.sub.slice(0, i); await sleep(/[,.!?]/.test(D.cfg.sub[i - 1]) ? 240 : 42); }
    await sleep(500); caret.classList.add("off");
    $("#nextLabel").textContent = D.cfg.nextBtn;
    $("#nextBtn").hidden = false;
    $("#nextBtn").addEventListener("click", async e => {
      ensureSong();
      FX.burst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 12);
      await notes(s);
    }, { once: true });
  }

  /* ================= 1b) Aradaki güzel mesajlar, sonra "Hazır mısın?" ================= */
  function drawSteps(box, at, total) {
    box.replaceChildren(...Array.from({ length: total }, (_, i) => el("i", { class: i < at ? "done" : i === at ? "on" : null })));
  }
  function revealWords(node, text, start = 200, gap = 110) {
    node.replaceChildren(); node.setAttribute("aria-label", text);
    const words = text.split(/\s+/).filter(Boolean);
    words.forEach((w, i) => { const sp = el("span", { class: "w", "aria-hidden": "true", text: w }); sp.style.animationDelay = start + i * gap + "ms"; node.append(sp, " "); });
    return start + words.length * gap + 700;
  }
  async function notes(prev) {
    const list = D.cfg.notes || [], total = list.length + 1;
    const sec = $("#note"), btn = $("#noteBtn");
    $("#noteLabel").textContent = D.cfg.noteBtn;
    let from = prev;
    for (let i = 0; i < list.length; i++) {
      if (from && !from.hidden) { from.classList.add("leaving"); await sleep(430); from.hidden = true; from.classList.remove("leaving"); }
      drawSteps($("#steps"), i, total);
      btn.classList.remove("show"); btn.disabled = true;
      const mark = $(".note-mark", sec); mark.style.animation = "none"; mark.offsetWidth; mark.style.animation = "";
      const dur = revealWords($("#noteText"), list[i], 450, 120);
      sec.hidden = false; sec.classList.add("entering"); setTimeout(() => sec.classList.remove("entering"), 850);
      await sleep(dur);
      btn.disabled = false; btn.classList.add("show");
      await new Promise(res => btn.addEventListener("click", e => { FX.burst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 8); res(); }, { once: true }));
      from = sec;
    }
    // Mesajı görmeye hazır mısın?
    const rd = $("#ready");
    drawSteps($("#steps2"), total - 1, total);
    $("#readyLabel").textContent = D.cfg.readyBtn;
    const dur = revealWords($("#readyText"), D.cfg.readyText, 500, 160);
    $("#readyBtn").style.setProperty("--rd", (reduced ? 0 : dur) + "ms");
    await swap(from, rd);
    await new Promise(res => $("#readyBtn").addEventListener("click", e => { FX.burst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 18); navigator.vibrate?.(30); res(); }, { once: true }));
    await swap(rd, $("#ask")); ask();
  }

  /* ================= 2) Teklif ================= */
  function ask() {
    const q = $("#question"), words = D.cfg.question.split(" ");
    q.setAttribute("aria-label", D.cfg.question);
    words.forEach((w, i) => {
      const sp = el("span", { class: "w", "aria-hidden": "true", text: w });
      sp.style.animationDelay = 250 + i * 220 + "ms";
      q.append(sp, " ");
    });
    const yes = $("#yesBtn"), no = $("#noBtn"), tease = $("#tease");
    $("#yesLabel").textContent = D.cfg.yes; no.textContent = D.cfg.no;
    for (const b of [yes, no]) b.style.opacity = "0";
    setTimeout(() => {
      for (const b of [yes, no]) { b.style.transition = "opacity .7s ease"; b.style.opacity = "1"; }
      setTimeout(() => { yes.style.transition = ""; no.style.transition = ""; }, 750);
    }, reduced ? 0 : 250 + words.length * 220 + 500);

    let tries = 0, lastFlee = 0, ox = 0, oy = 0;
    // "Hayır" her basışta ekranın başka bir yerine yaylanarak kaçar, "Evet" büyür
    const flee = e => {
      e.preventDefault(); e.stopPropagation();
      if (Date.now() - lastFlee < 450) return; // dokunmada pointerdown + click birlikte gelir
      lastFlee = Date.now(); tries++;
      if (!no.classList.contains("free")) {
        const r0 = no.getBoundingClientRect();
        ox = r0.left; oy = r0.top;
        no.style.left = ox + "px"; no.style.top = oy + "px"; no.style.transform = "translate(0,0)";
        no.classList.add("free"); no.offsetWidth;
      }
      const r = no.getBoundingClientRect(), yr = yes.getBoundingClientRect();
      const pad = 18, w = r.width, h = r.height, top = 64;
      let x, y, n = 0;
      do {
        x = pad + Math.random() * Math.max(0, innerWidth - w - pad * 2);
        y = top + Math.random() * Math.max(0, innerHeight - h - top - pad - 24);
        n++;
      } while (n < 40 && ((x < yr.right + 24 && x + w > yr.left - 24 && y < yr.bottom + 24 && y + h > yr.top - 24) || Math.hypot(x - r.left, y - r.top) < 120));
      no.style.transform = `translate(${x - ox}px, ${y - oy}px) rotate(${((Math.random() - .5) * 14).toFixed(1)}deg)`;
      const list = D.cfg.teases; tease.textContent = list.length ? list[(tries - 1) % list.length] : "";
      tease.classList.remove("pop"); tease.offsetWidth; tease.classList.add("pop");
      yes.style.setProperty("--grow", Math.min(1.6, 1 + tries * .07).toFixed(2));
      navigator.vibrate?.(25);
    };
    no.addEventListener("pointerdown", flee);
    no.addEventListener("click", flee);
    no.addEventListener("mouseenter", e => { if (matchMedia("(hover:hover)").matches) flee(e); });
    no.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") flee(e); });

    yes.addEventListener("click", async e => {
      yes.disabled = true;
      const sng = ensureSong(); if (sng) { sng.currentTime = 0; sng.play().catch(() => {}); }
      FX.burst(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, 26);
      navigator.vibrate?.([60, 40, 120]);
      no.style.opacity = "0";
      post("answer", { noTries: tries }).catch(() => toast("Cevabın kaydedilemedi, internetini kontrol et.", "wifi"));
      await sleep(250); no.remove();
      await swap($("#ask"), $("#yay")); yay();
    }, { once: true });
  }

  /* ================= 3) Evet ================= */
  function yay() {
    const t = $("#yayTitle"), text = D.cfg.yayTitle;
    t.setAttribute("aria-label", text);
    [...text].forEach((ch, i) => { const sp = el("span", { class: "ch grad", "aria-hidden": "true", text: ch === " " ? "\u00a0" : ch }); sp.style.animationDelay = 700 + i * 55 + "ms"; t.append(sp); });
    $("#yayText").textContent = D.cfg.yayText;
    $("#okLabel").textContent = D.cfg.okBtn;
    setTimeout(() => FX.confetti(160), reduced ? 0 : 900);
    setTimeout(() => FX.rain(30), reduced ? 0 : 1800);
    $("#okBtn").addEventListener("click", async () => {
      try { D = await get(true); ver = D.v; } catch {}
      await swap($("#yay"), $("#home")); showHome();
    }, { once: true });
  }

  /* ================= 4) Ana sayfa ================= */
  let homeReady = false;
  function showHome() {
    if (D.cfg.songUrl) $("#musicBtn").hidden = false;
    if (song && !song.paused) $("#musicBtn").setAttribute("aria-pressed", "true");
    $$("#p-biz [data-reveal]").forEach((n, i) => n.style.setProperty("--d", 80 + i * 90 + "ms"));
    if (!homeReady) { homeReady = true; setupHome(); }
    render(); markSeenMsgs();
    schedule(0);
  }

  function setupHome() {
    $("#homeTitle").textContent = `${D.cfg.hisName} & ${D.cfg.herName}`;
    $$(".tabbar button").forEach(b => b.addEventListener("click", () => openTab(b.dataset.p)));
    $("#heartBtn").addEventListener("click", sendHeart);
    $("#chatHeart").addEventListener("click", sendHeart);

    const lr = $("#loveRange"); let loveT;
    lr.addEventListener("input", () => {
      setRange(lr); $("#loveOut").textContent = "%" + lr.value;
      clearTimeout(loveT); loveT = setTimeout(() => post("love", { value: +lr.value }).then(() => schedule(0)).catch(e => toast(e.message, "wifi")), 500);
    });

    const ta = $("#chatInput");
    ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(130, ta.scrollHeight) + "px"; });
    ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && matchMedia("(hover:hover)").matches) { e.preventDefault(); $("#chatForm").requestSubmit(); } });
    $("#chatForm").addEventListener("submit", async e => {
      e.preventDefault();
      const text = ta.value.trim(); if (!text) return;
      ta.value = ""; ta.style.height = "auto"; ta.focus();
      pending.push({ id: "p" + Date.now(), from: D.me, type: "msg", text, ts: Date.now(), pending: true }); drawChat(true);
      try { await post("msg", { text }); } catch (err) { toast(err.message, "wifi"); ta.value = text; }
      pending = []; schedule(0);
    });

    $("#statusGrid").append(...STATUSES.map(([k, ic, l]) => el("button", { role: "radio", "aria-checked": "false", "data-k": k, onclick: () => setStatus(k) },
      el("span", { class: "s-ico", "aria-hidden": "true" }, icon(ic)), el("span", { class: "t", text: l }))));
    $("#customStatus").addEventListener("submit", e => { e.preventDefault(); const t = $("#customText").value.trim(); if (t) setStatus("ozel", t); });

    setupBattery(); setupLocation(); setupInstall();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { lastPing = 0; schedule(0); } });
    hydrateIcons($("#home"));
  }

  function openTab(p) {
    if (p === tab) return;
    tab = p;
    $$(".tabbar button").forEach((b, i) => { const on = b.dataset.p === p; b.setAttribute("aria-selected", String(on)); if (on) $(".tab-pill").style.setProperty("--i", i); });
    $$(".page").forEach(s => {
      const on = s.id === "p-" + p; s.hidden = !on;
      if (on) { s.classList.remove("enter"); s.offsetWidth; s.classList.add("enter"); }
    });
    if (p === "chat") { drawChat(true); markSeenMsgs(); }
    if (p === "map") setTimeout(drawMap, 60);
    scrollTo({ top: p === "chat" ? document.body.scrollHeight : 0, behavior: "instant" });
    schedule(0);
  }

  async function sendHeart(e) {
    const r = e.currentTarget.getBoundingClientRect();
    FX.burst(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, 16);
    const hb = $("#heartBtn"); hb.classList.remove("hit"); hb.offsetWidth; hb.classList.add("hit");
    navigator.vibrate?.(20);
    D.hearts[D.me]++; drawHearts();
    try { await post("heart"); schedule(0); } catch (err) { toast(err.message, "wifi"); }
  }

  async function setStatus(k, text = "") {
    const s = D.state[D.me]; s.status = k; s.statusText = text; s.statusAt = Date.now();
    drawStatusGrid(); drawPeople();
    try {
      await post("status", { status: k, text });
      toast("Durumun güncellendi", k === "ozel" ? "pencil" : STATUSES.find(x => x[0] === k)[1]);
      if (k === "ozel") $("#customText").value = "";
      schedule(0);
    } catch (e) { toast(e.message, "wifi"); }
  }

  const setRange = r => r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min) * 100) + "%");

  /* ---------- Çizim ---------- */
  function render() {
    drawBanner(); drawPeople(); drawHearts(); drawLove(); drawStatusGrid(); drawBatteryForm();
    drawChat(); drawUnread(); if (tab === "map") drawMap(); drawDistance();
    if (D.cfg.songUrl) $("#musicBtn").hidden = false;
  }

  const dayDiff = ts => Math.floor((Date.now() - ts) / 86400000);
  const hm = ts => new Date(ts).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  const dateTr = ts => new Date(ts).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

  // Sayılar yumuşakça sayarak değişir
  function countTo(node, to, prefix = "") {
    const from = node.dataset.v != null ? Number(node.dataset.v) : to;
    node.dataset.v = to;
    if (reduced || from === to) { node.textContent = prefix + to; return; }
    const t0 = performance.now(), dur = 700;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      node.textContent = prefix + Math.round(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function drawBanner() {
    const b = $("#answerBanner"), a = D.answer, her = D.cfg.herName;
    let ic, main, sub = "";
    if (a) {
      const days = dayDiff(a.at);
      ic = "heart-fill"; main = days < 1 ? "Bugün birlikteyiz" : `${days} gündür birlikteyiz`;
      sub = `${dateTr(a.at)} tarihinden beri`;
      if (D.me === "him" && a.noTries) sub += ` · “Hayır”a ${a.noTries} kez basmaya çalıştı`;
    } else if (D.me === "him") {
      ic = D.opened ? "eye" : "send";
      main = D.opened ? `${her} sayfayı açtı` : `${her} henüz sayfayı açmadı`;
      sub = D.opened ? `${hm(D.opened)} · henüz cevap vermedi` : "Linki ona gönderdiğinden emin ol";
    } else { b.hidden = true; return; }
    b.replaceChildren(el("span", { class: "b-ico", "aria-hidden": "true" }, icon(ic)), el("span", {}, main, sub ? el("small", { text: sub }) : null));
    b.hidden = false;
  }

  function presence(r) {
    const t = D.seen[r];
    if (!t) return ["Henüz girmedi", false];
    const s = (Date.now() - t) / 1000;
    if (s < 75) return ["Çevrimiçi", true];
    if (s < 3600) return [`${Math.max(1, Math.round(s / 60))} dk önce`, false];
    if (s < 86400) return [`${Math.round(s / 3600)} sa önce`, false];
    return [new Date(t).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }), false];
  }

  function personCard(r, isMe) {
    const st = D.state[r], nm = nameOf(r) || "?", [pt, on] = presence(r);
    const s = STATUSES.find(x => x[0] === st.status);
    let pill;
    if (st.status === "ozel" && st.statusText) pill = el("span", { class: "pill" }, icon("pencil"), el("span", { class: "t", text: st.statusText }));
    else if (s) pill = el("span", { class: "pill", title: st.statusAt ? `${hm(st.statusAt)} itibarıyla` : null }, icon(s[1]), el("span", { class: "t", text: s[2] }));
    else if (isMe) pill = el("button", { class: "pill ghost", onclick: () => openTab("me") }, icon("plus"), el("span", { class: "t", text: "Durum seç" }));
    else pill = el("span", { class: "pill ghost" }, el("span", { class: "t", text: "Durum yok" }));
    let bat = null;
    if (st.battery != null) {
      const fresh = st.batteryAt && Date.now() - st.batteryAt < 6 * 3600e3, lvl = st.battery;
      bat = el("span", { class: `batt${lvl <= 20 ? " low" : lvl <= 45 ? " mid" : ""}${fresh ? "" : " old"}`, title: st.batteryAt ? `Güncelleme: ${hm(st.batteryAt)}` : null },
        el("span", { class: "cell" }, el("i", { style: `width:calc(${Math.max(6, lvl)}% - 3px)` })),
        `%${lvl}`, st.charging ? el("span", { class: "z" }, icon("zap")) : null);
    }
    return [
      el("div", { class: "avatar" + (isMe ? "" : " other"), "aria-hidden": "true" }, el("b", { text: nm[0] }), el("i", { class: "presence" + (on || isMe ? " on" : "") })),
      el("div", { class: "nm", text: nm }),
      el("div", { class: "act", text: isMe ? "Sen" : pt }),
      pill, bat
    ].filter(Boolean);
  }

  function drawPeople() {
    $("#card-me").replaceChildren(...personCard(D.me, true));
    $("#card-other").replaceChildren(...personCard(other(), false));
    const km = distanceKm();
    $("#distMini").textContent = km != null ? fmtKm(km) : "";
  }

  function drawHearts() {
    countTo($("#hMine"), D.hearts[D.me]);
    countTo($("#hTheirs"), D.hearts[other()]);
    $("#hTheirsLabel").textContent = nameOf(other());
  }

  function drawLove() {
    const mine = D.state[D.me].love, theirs = D.state[other()].love, o = nameOf(other());
    const lr = $("#loveRange");
    if (document.activeElement !== lr) { lr.value = mine ?? 100; $("#loveOut").textContent = "%" + lr.value; }
    setRange(lr);
    const box = $("#loveOther");
    const key = String(theirs);
    if (box.dataset.k === key) return;
    const prevPct = box.dataset.k && box.dataset.k !== "null" ? Number(box.dataset.k) : 0;
    box.dataset.k = key;
    if (theirs == null) { box.replaceChildren(el("div", { class: "ring-prog" }, ringSvg(0), el("b", { text: "–" })), el("p", {}, `${o} henüz ölçmedi`, el("small", { text: "Ölçtüğünde burada görünecek" }))); return; }
    const C = 2 * Math.PI * 27, ring = ringSvg(prevPct), b = el("b", { text: "%" + prevPct });
    b.dataset.v = prevPct; countTo(b, theirs, "%");
    box.replaceChildren(el("div", { class: "ring-prog" }, ring, b),
      el("p", {}, theirs >= 100 ? `${o} seni sonsuz seviyor` : `${o} seni %${theirs} seviyor`, el("small", { text: "Onun ölçtüğü" })));
    requestAnimationFrame(() => requestAnimationFrame(() => { ring.querySelector(".fgc").style.strokeDashoffset = C * (1 - theirs / 100); }));
  }
  function ringSvg(startPct) {
    const C = 2 * Math.PI * 27;
    const t = document.createElement("template");
    t.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9aa9"/><stop offset="1" stop-color="#ff3d77"/></linearGradient></defs><circle class="bgc" cx="32" cy="32" r="27"/><circle class="fgc" cx="32" cy="32" r="27" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - startPct / 100)}"/></svg>`;
    return t.content.firstChild;
  }

  function drawStatusGrid() {
    const cur = D.state[D.me].status;
    $$("#statusGrid button").forEach(b => b.setAttribute("aria-checked", String(b.dataset.k === cur)));
  }

  /* ---------- Sohbet ---------- */
  let pending = [], lastMsgKey = "", knownIds = null, rendered = new Set();
  function drawChat(force) {
    const msgs = [...D.msgs, ...pending];
    if (knownIds) for (const m of D.msgs) if (!knownIds.has(m.id) && m.from !== D.me) incoming(m);
    knownIds = new Set(D.msgs.map(m => m.id));
    const key = msgs.length + ":" + (msgs[msgs.length - 1]?.id || "") + ":" + D.read[other()];
    if (!force && key === lastMsgKey) return;
    const first = lastMsgKey === "";
    lastMsgKey = key;
    const list = $("#chat");
    const nearBottom = innerHeight + scrollY >= document.body.scrollHeight - 160;
    list.replaceChildren();
    if (!msgs.length) list.append(el("li", { class: "empty-chat" }, el("span", { class: "e-ico", "aria-hidden": "true" }, icon("chat")), el("span", { text: "Henüz mesaj yok. İlk mesajı sen yaz." })));
    let lastDay = "";
    const now = new Set();
    for (const m of msgs) {
      // Gönderilen mesaj sunucudan gelince tekrar canlanmasın
      const k = m.type === "msg" ? `${m.from}:${m.text}:${Math.round(m.ts / 10000)}` : m.id;
      const isNew = !first && !rendered.has(k) && !(m.type === "msg" && [...rendered].some(x => x.startsWith(`${m.from}:${m.text}:`)));
      now.add(k);
      const day = new Date(m.ts).toDateString();
      if (day !== lastDay) {
        lastDay = day;
        const today = new Date().toDateString() === day, yest = new Date(Date.now() - 86400000).toDateString() === day;
        list.append(el("li", { class: "day", text: today ? "Bugün" : yest ? "Dün" : dateTr(m.ts) }));
      }
      const mine = m.from === D.me;
      if (m.type === "yes") list.append(el("li", { class: "sys" }, el("span", { class: "s-ico", "aria-hidden": "true" }, icon("ring")), `${D.cfg.herName} “Evet” dedi`, el("span", { class: "muted small", text: hm(m.ts) })));
      else if (m.type === "heart") list.append(el("li", { class: `bubble heart ${mine ? "mine" : "theirs"}${isNew ? " pop" : ""}`, "aria-label": `${nameOf(m.from)} kalp attı` }, icon("heart-fill"), el("span", { class: "meta", text: hm(m.ts) })));
      else list.append(el("li", { class: `bubble ${mine ? "mine" : "theirs"}${isNew ? " pop" : ""}`, style: m.pending ? "opacity:.75" : null }, m.text,
        el("span", { class: "meta" }, m.pending ? "gönderiliyor" : hm(m.ts))));
    }
    rendered = now;
    const lastMine = [...D.msgs].reverse().find(m => m.from === D.me && m.type !== "yes");
    if (lastMine && !pending.length && D.read[other()] >= lastMine.ts && msgs[msgs.length - 1] === lastMine)
      list.append(el("li", { class: "seen" }, icon("checks"), "Görüldü"));
    if (tab === "chat" && (force || nearBottom)) requestAnimationFrame(() => scrollTo({ top: document.body.scrollHeight, behavior: first ? "instant" : "smooth" }));
  }

  function incoming(m) {
    const who = nameOf(m.from);
    if (m.type === "heart") { FX.burst(innerWidth / 2, innerHeight * .45, 24); navigator.vibrate?.([30, 50, 30]); toast(`${who} sana kalp attı`); }
    else if (m.type === "yes") { FX.confetti(140); toast(`${who} “Evet” dedi!`, "ring"); }
    else if (tab !== "chat" || document.hidden) { toast(`${who}: ${m.text.slice(0, 70)}`, "chat"); navigator.vibrate?.(40); }
  }

  function unreadCount() { return D.msgs.filter(m => m.from !== D.me && m.ts > D.read[D.me]).length; }
  function drawUnread() { const n = unreadCount(), b = $("#unread"); b.hidden = !n; b.textContent = n > 9 ? "9+" : n; }
  function markSeenMsgs() {
    if (tab !== "chat" || document.hidden) return;
    const lastTheirs = [...D.msgs].reverse().find(m => m.from !== D.me);
    if (lastTheirs && lastTheirs.ts > D.read[D.me]) {
      D.read[D.me] = lastTheirs.ts; drawUnread();
      post("read", { upTo: lastTheirs.ts }).catch(() => {});
    }
  }

  /* ---------- Şarj ---------- */
  let batAuto = false;
  async function setupBattery() {
    const range = $("#batRange"), out = $("#batOut");
    range.addEventListener("input", () => { out.textContent = "%" + range.value; setRange(range); drawBatteryForm.touched = true; });
    $("#batSave").addEventListener("click", async () => {
      try { await post("battery", { level: +range.value, charging: $("#batCharging").checked }); toast("Şarjın güncellendi", "zap"); schedule(0); }
      catch (e) { toast(e.message, "wifi"); }
    });
    setRange(range);
    if (!navigator.getBattery) return; // iPhone tarayıcısı şarj bilgisini vermez, elle girilir
    try {
      const bat = await navigator.getBattery();
      batAuto = true; $("#batteryAutoNote").hidden = false; $("#batManual").hidden = true;
      let lastSent = -1, lastCh = null;
      const push = () => {
        const lvl = Math.round(bat.level * 100);
        out.textContent = "%" + lvl;
        if (lvl === lastSent && bat.charging === lastCh) return;
        lastSent = lvl; lastCh = bat.charging;
        post("battery", { level: lvl, charging: bat.charging, auto: true }).catch(() => {});
      };
      push();
      bat.addEventListener("levelchange", push); bat.addEventListener("chargingchange", push);
      setInterval(() => { lastSent = -1; push(); }, 10 * 60e3);
    } catch {}
  }
  function drawBatteryForm() {
    if (batAuto || drawBatteryForm.touched) return;
    const st = D.state[D.me], range = $("#batRange");
    if (st.battery != null) { range.value = st.battery; $("#batOut").textContent = "%" + st.battery; $("#batCharging").checked = st.charging; setRange(range); }
  }

  /* ---------- Konum: sadece kişi açarsa ve sayfa açıkken ---------- */
  let watchId = null, lastSentLoc = null, map = null, markers = {};
  function setupLocation() {
    const tg = $("#locToggle");
    tg.checked = !!ls.get("biz-loc-on");
    tg.addEventListener("change", () => tg.checked ? startLoc() : stopLoc(true));
    if (tg.checked) startLoc();
  }
  const locMsg = (text, live) => $("#locStatus").replaceChildren(...[live ? el("i", { class: "live", "aria-hidden": "true" }) : null, text].filter(Boolean));
  function startLoc() {
    const tg = $("#locToggle");
    if (!navigator.geolocation) { locMsg("Bu tarayıcı konum paylaşmayı desteklemiyor."); tg.checked = false; return; }
    ls.set("biz-loc-on", true); locMsg("Konum alınıyor…");
    watchId = navigator.geolocation.watchPosition(p => {
      const { latitude: lat, longitude: lng, accuracy: acc } = p.coords, now = Date.now();
      const moved = lastSentLoc ? haversine(lat, lng, lastSentLoc.lat, lastSentLoc.lng) * 1000 : Infinity;
      if (!lastSentLoc || moved > 40 || now - lastSentLoc.at > 90e3) {
        lastSentLoc = { lat, lng, at: now };
        D.state[D.me].loc = { lat, lng, acc, at: now };
        post("location", { lat, lng, acc }).then(() => schedule(0)).catch(() => {});
        drawDistance(); drawPeople(); if (tab === "map") drawMap();
      }
      locMsg(`Konumun paylaşılıyor · ${hm(now)}`, true);
    }, err => {
      locMsg(err.code === 1 ? "Konum izni verilmedi. Tarayıcı ayarlarından bu siteye konum izni verebilirsin." : "Konum alınamadı, açık alanda tekrar dene.");
      if (err.code === 1) { tg.checked = false; stopLoc(false); }
    }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 25000 });
  }
  function stopLoc(tell) {
    if (watchId != null) navigator.geolocation.clearWatch(watchId);
    watchId = null; lastSentLoc = null; ls.set("biz-loc-on", false);
    if (tell) { D.state[D.me].loc = null; post("location", { off: true }).then(() => schedule(0)).catch(() => {}); locMsg("Konum paylaşımı kapalı."); drawMap(); drawDistance(); drawPeople(); }
  }
  function haversine(a, b, c, d) {
    const R = 6371, toR = x => x * Math.PI / 180, dLat = toR(c - a), dLng = toR(d - b);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a)) * Math.cos(toR(c)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function distanceKm() { const a = D.state.him.loc, b = D.state.her.loc; return a && b ? haversine(a.lat, a.lng, b.lat, b.lng) : null; }
  const fmtKm = km => km < 1 ? `${Math.round(km * 1000)} m` : `${km.toLocaleString("tr-TR", { maximumFractionDigits: km < 10 ? 1 : 0 })} km`;
  function drawDistance() {
    const km = distanceKm(), o = nameOf(other()), box = $("#distance");
    if (km != null) box.replaceChildren(el("span", { class: "d-ico", "aria-hidden": "true" }, icon("heart-fill")), `Aranızda ${fmtKm(km)} var`);
    else box.replaceChildren(D.state[other()].loc ? "Senin konumun kapalı" : `${o} konumunu paylaşmıyor`);
    box.classList.toggle("muted", km == null);
  }
  function drawMap() {
    const box = $("#map");
    const pts = ["him", "her"].map(r => [r, D.state[r].loc]).filter(([, l]) => l);
    const empty = (ic, text) => { if (map) { map.remove(); map = null; markers = {}; } box.replaceChildren(el("div", { class: "empty" }, el("span", { class: "e-ico", "aria-hidden": "true" }, icon(ic)), el("span", { text }))); };
    if (!window.L) return empty("wifi", "Harita yüklenemedi. İnternet bağlantını kontrol et.");
    if (!pts.length) return empty("pin", "Henüz paylaşılan konum yok. Paylaşmak için yukarıdaki anahtarı aç.");
    if (!map) {
      box.replaceChildren();
      map = L.map(box, { zoomControl: false, attributionControl: true });
      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", { maxZoom: 19, subdomains: "abcd", attribution: "© OpenStreetMap, © CARTO" }).addTo(map);
      markers = {}; drawMap.fitted = 0;
    }
    for (const r of ["him", "her"]) {
      const l = D.state[r].loc;
      if (!l) { if (markers[r]) { markers[r].remove(); delete markers[r]; } continue; }
      const initial = (nameOf(r) || "?")[0].replace(/[<>&"']/g, "");
      const iconL = L.divIcon({ className: "", html: `<div class="pin${r === D.me ? "" : " other"}"><i class="p"></i><b>${initial}</b></div>`, iconSize: [46, 46], iconAnchor: [23, 50] });
      const label = `${nameOf(r)} · ${hm(l.at)}`;
      if (markers[r]) markers[r].setLatLng([l.lat, l.lng]).setTooltipContent(label);
      else markers[r] = L.marker([l.lat, l.lng], { icon: iconL }).addTo(map).bindTooltip(label, { direction: "top", offset: [0, -46] });
    }
    const ll = pts.map(([, l]) => [l.lat, l.lng]);
    if (drawMap.fitted !== ll.length) {
      drawMap.fitted = ll.length;
      ll.length === 1 ? map.setView(ll[0], 15) : map.fitBounds(ll, { padding: [60, 60], maxZoom: 16 });
    }
    setTimeout(() => map && map.invalidateSize(), 80);
  }

  /* ---------- Ana ekrana ekle ---------- */
  let installEvt = null;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (homeReady) setupInstall(); });
  function setupInstall() {
    const card = $("#installCard");
    const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (standalone || ls.get("biz-install-hide")) { card.hidden = true; return; }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (!installEvt && !ios) { card.hidden = true; return; }
    const close = el("button", { class: "round-btn x", "aria-label": "Kapat", onclick: () => { ls.set("biz-install-hide", true); card.hidden = true; } }, icon("x"));
    const text = ios
      ? el("p", {}, el("b", { text: "Uygulama gibi kullan" }), "Alttaki ", el("span", { class: "inline", "aria-hidden": "true" }, icon("share")), " Paylaş simgesine dokun, sonra “Ana Ekrana Ekle”yi seç.")
      : el("p", {}, el("b", { text: "Uygulama gibi kullan" }), "Ana ekranına ekle, tek dokunuşla aç.");
    const kids = [el("span", { class: "i-ico", "aria-hidden": "true" }, icon("heart-fill")), text];
    if (installEvt) kids.push(el("button", { class: "btn small", onclick: async () => { installEvt.prompt(); const r = await installEvt.userChoice.catch(() => null); if (r?.outcome === "accepted") card.hidden = true; installEvt = null; } }, "Ekle"));
    kids.push(close);
    card.replaceChildren(...kids); card.hidden = false;
  }

  /* ---------- Güncelleme döngüsü ---------- */
  let timer = null, busy = false;
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(tick, ms ?? (tab === "chat" ? 3000 : 6000)); }
  async function tick() {
    if (document.hidden) return;
    if (busy) return schedule(500);
    busy = true;
    try {
      const d = await get(false);
      if (d.same) { D.seen = d.seen; drawPeople(); }
      else { D = d; ver = d.v; render(); markSeenMsgs(); }
    } catch {}
    busy = false;
    schedule();
  }
  setInterval(() => { if (D && homeReady && !document.hidden) drawPeople(); }, 30000);

  boot();
})();
