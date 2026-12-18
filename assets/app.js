/* Şirin Kalp – sevgiliye özel sürpriz site
   Ayarlar önce /api/site'den (admin paneli), yoksa /sites/<slug>.json dosyasından okunur.
   Adres: alanadi.com/<slug>   (boş adres = demo) */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid != null) n.append(kid.nodeType ? kid : document.createTextNode(kid));
    return n;
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slug = (location.pathname.replace(/^\/+|\/+$/g, "") || "demo").toLowerCase();
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(`sk:${slug}:${k}`)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(`sk:${slug}:${k}`, JSON.stringify(v)); } catch {} }
  };
  const fmt = n => n.toLocaleString("tr-TR");
  const pad = n => String(n).padStart(2, "0");
  const MONTHS = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
  const trDate = d => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

  let C;              // müşteri ayarları
  let server = false; // ayarlar admin panelinden mi geliyor (true) yoksa sabit dosyadan mı (false)
  let lockMeta = null;

  /* ---------- Olay kaydı: admin panelinde "Mesajlar" olarak görünür ---------- */
  function track(type, data = {}) {
    if (!server) return Promise.resolve();
    const payload = JSON.stringify({ slug, type, data });
    return fetch("/api/event", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true })
      .then(r => r.ok).catch(() => false);
  }
  const once = (key, fn) => { try { if (sessionStorage.getItem(`sk:${slug}:once:${key}`)) return; sessionStorage.setItem(`sk:${slug}:once:${key}`, "1"); } catch {} fn(); };

  /* ---------- Başlangıç ---------- */
  async function boot() {
    if (!/^[a-z0-9-]+$/.test(slug)) return showError();
    // 1) Admin panelinden oluşturulan site
    try {
      const r = await fetch(`/api/site?slug=${encodeURIComponent(slug)}`, { cache: "no-store" });
      if (r.ok) {
        const d = await r.json();
        server = true;
        if (d.locked) lockMeta = d; else C = d.config;
      }
    } catch {}
    // 2) Eski usul: sites/<slug>.json dosyası
    if (!server) {
      try {
        const r = await fetch(`/sites/${slug}.json`, { cache: "no-cache" });
        if (!r.ok) throw 0;
        C = await r.json();
      } catch { return showError(); }
    }

    const look = C || lockMeta;
    document.body.dataset.theme = look.theme || "romantik";
    if (look.pageTitle) document.title = look.pageTitle;
    startSky();
    once("open", () => track("open"));

    if (lockMeta || (C && C.pin)) showLock(); else afterUnlock();
  }
  function afterUnlock() { C.envelope !== false ? showEnvelope() : showStory(); }
  function showError() { $("#error").hidden = false; }

  /* ---------- Arka plan kalpleri ---------- */
  function startSky() {
    if (reduced) return;
    const sky = $("#sky");
    const spawn = () => {
      if (document.hidden) return;
      const h = el("span", { class: "float-heart", text: "♥" });
      h.style.left = Math.random() * 100 + "vw";
      h.style.fontSize = 8 + Math.random() * 14 + "px";
      h.style.animationDuration = 9 + Math.random() * 8 + "s";
      sky.append(h);
      h.addEventListener("animationend", () => h.remove());
    };
    for (let i = 0; i < 6; i++) setTimeout(spawn, i * 700);
    setInterval(spawn, 1400);
  }

  /* ---------- Şifreli giriş ---------- */
  function showLock() {
    const meta = lockMeta || C;
    const len = lockMeta ? lockMeta.pinLength : String(C.pin).length;
    const lock = $("#lock"); lock.hidden = false;
    if (meta.lockTitle) $(".lock-title", lock).textContent = meta.lockTitle;
    $("#pinHint").textContent = meta.pinHint || "";
    const dots = $("#pinDots");
    for (let i = 0; i < len; i++) dots.append(el("span"));
    let entry = "", busy = false;
    const draw = () => [...dots.children].forEach((d, i) => d.classList.toggle("on", i < entry.length));
    const wrong = () => {
      dots.classList.add("shake"); navigator.vibrate?.(120);
      setTimeout(() => { dots.classList.remove("shake"); entry = ""; draw(); busy = false; }, 420);
    };
    const ok = () => {
      track("unlock");
      setTimeout(() => { lock.hidden = true; afterUnlock(); }, 250);
    };
    // Sunucu modunda şifre sunucuda kontrol edilir; içerik ancak doğru şifreyle gelir.
    const verify = async code => {
      if (!lockMeta) return code === String(C.pin) ? ok() : wrong();
      busy = true;
      try {
        const r = await fetch("/api/site", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, pin: code }) });
        if (!r.ok) return wrong();
        C = (await r.json()).config; busy = false; ok();
      } catch { wrong(); }
    };
    const press = k => {
      if (busy) return;
      if (k === "del") entry = entry.slice(0, -1);
      else if (entry.length < len) entry += k;
      draw();
      if (entry.length === len) verify(entry);
    };
    const keys = ["1","2","3","4","5","6","7","8","9","","0","del"];
    const pad = $("#keypad");
    keys.forEach(k => {
      if (!k) return pad.append(el("button", { class: "ghost", tabindex: "-1", "aria-hidden": "true" }));
      pad.append(el("button", { "aria-label": k === "del" ? "Sil" : k, onclick: () => press(k) }, k === "del" ? "⌫" : k));
    });
    addEventListener("keydown", e => {
      if (lock.hidden) return;
      if (/^\d$/.test(e.key)) press(e.key);
      if (e.key === "Backspace") press("del");
    });
  }

  /* ---------- Zarf ---------- */
  function showEnvelope() {
    const env = C.envelope || {};
    const s = $("#envelope"); s.hidden = false;
    if (env.top) $("#envTop").textContent = env.top;
    $("#envName").textContent = C.to ? C.to + "," : "";
    if (env.sub) $("#envSub").textContent = env.sub;
    if (env.note) $("#envNote").textContent = env.note;
    $("#envBtn").addEventListener("click", function () {
      if (this.classList.contains("open")) return;
      this.classList.add("open");
      once("envelope", () => track("envelope"));
      Music.start();
      setTimeout(() => { s.hidden = true; showStory(); }, reduced ? 200 : 1900);
    }, { once: false });
  }

  /* ---------- Hikaye ---------- */
  const SECTIONS = {
    counter: renderCounter, gallery: renderGallery, timeline: renderTimeline, reasons: renderReasons,
    quiz: renderQuiz, song: renderSong, meter: renderMeter, coupons: renderCoupons, dreams: renderDreams,
    scratch: renderScratch, countdown: renderCountdown, question: renderQuestion, letter: renderLetter,
    reply: renderReply, final: renderFinal
  };
  const DEFAULT_ORDER = ["counter","gallery","timeline","reasons","quiz","song","meter","coupons","dreams","scratch","countdown","question","letter","reply","final"];

  function showStory() {
    Music.start();
    const main = $("#story"); main.hidden = false;
    const order = Array.isArray(C.order) ? C.order : DEFAULT_ORDER;
    for (const key of order) {
      if (C[key] == null || C[key] === false || !SECTIONS[key]) continue;
      const part = el("section", { class: `part part-${key}`, id: key });
      SECTIONS[key](part, C[key]);
      main.append(part);
    }
    const bar = el("div", { class: "progress", "aria-hidden": "true" });
    document.body.append(bar);
    addEventListener("scroll", () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
    }, { passive: true });
    scrollTo(0, 0);
  }
  const head = (part, kicker, title) => {
    if (kicker) part.append(el("p", { class: "kicker", text: kicker }));
    if (title) part.append(el("h2", { text: title }));
  };
  const onVisible = (node, fn, threshold = 0.45) => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { threshold });
    io.observe(node);
  };

  /* Tanışma sayacı */
  function renderCounter(part, c) {
    const since = new Date(c.since);
    head(part, c.kicker || "Seninle tanışalı", null);
    const big = el("p", { class: "big-num" }), unit = el("p", { class: "big-unit", text: "gün oldu" });
    const [h, m, s] = ["saat","dakika","saniye"].map(l => { const b = el("b"); return [b, el("div", { class: "tick" }, b, el("small", { text: l }))]; });
    const beats = el("b");
    part.append(el("div", {}, big, unit,
      el("div", { class: "ticks" }, h[1], m[1], s[1]),
      el("p", { class: "since", text: `${trDate(since)} tarihinden beri` }),
      c.heartbeats === false ? null : el("p", { class: "beats" }, "Bu sürede kalbim seninle tam ", beats, " kez attı.")));
    const tick = () => {
      const diff = Math.max(0, Date.now() - since);
      const sec = Math.floor(diff / 1000);
      big.textContent = fmt(Math.floor(sec / 86400));
      h[0].textContent = Math.floor(sec % 86400 / 3600);
      m[0].textContent = Math.floor(sec % 3600 / 60);
      s[0].textContent = sec % 60;
      beats.textContent = fmt(Math.floor(sec * 1.2)); // dakikada ~72 atış
    };
    tick(); setInterval(tick, 1000);
  }

  /* Fotoğraf galerisi */
  function renderGallery(part, g) {
    const items = Array.isArray(g) ? g : g.items;
    head(part, g.kicker || "Bizim karelerimiz", g.title || "En güzel anlarımız");
    const track = el("div", { class: "gallery" });
    const dots = el("div", { class: "dots", "aria-hidden": "true" });
    items.forEach((it, i) => {
      track.append(el("figure", { class: "polaroid", style: `--r:${[-2.5, 1.8, -1.2, 2.4][i % 4]}deg` },
        el("img", { src: it.src, alt: it.note || "Fotoğrafımız", loading: "lazy", decoding: "async" }),
        it.note ? el("p", { text: it.note }) : null));
      dots.append(el("i", { class: i === 0 ? "on" : "" }));
    });
    track.addEventListener("scroll", () => {
      const w = track.firstElementChild.getBoundingClientRect().width + 18;
      const idx = Math.round(track.scrollLeft / w);
      [...dots.children].forEach((d, i) => d.classList.toggle("on", i === idx));
    }, { passive: true });
    part.append(track, dots);
  }

  /* Anılarımız */
  function renderTimeline(part, t) {
    const items = Array.isArray(t) ? t : t.items;
    head(part, t.kicker || "Hikayemiz", t.title || "Birlikte yazdıklarımız");
    part.append(el("ol", { class: "timeline" }, items.map(it =>
      el("li", {}, el("time", { text: it.date }), el("h3", { text: it.title }), it.text ? el("p", { text: it.text }) : null))));
  }

  /* Sevme nedenleri */
  function renderReasons(part, r) {
    const items = Array.isArray(r) ? r : r.items;
    head(part, r.kicker || "Kartlara dokun", r.title || `Seni sevmemin ${items.length} nedeni`);
    part.append(el("div", { class: "reasons" }, items.map(txt => {
      const b = el("button", { class: "reason", "aria-label": "Kartı çevir" }, el("span", { class: "front", text: "♥" }), el("span", { class: "back", text: txt }));
      b.addEventListener("click", () => b.classList.toggle("flip"));
      return b;
    })));
  }

  /* Beni ne kadar tanıyorsun? */
  function renderQuiz(part, q) {
    const qs = Array.isArray(q) ? q : q.questions;
    head(part, q.kicker || "Küçük bir test", q.title || "Beni ne kadar tanıyorsun?");
    const box = el("div", { class: "panel" }); part.append(box);
    let i = 0, score = 0;
    const show = () => {
      box.replaceChildren();
      if (i >= qs.length) {
        const pct = Math.round(score / qs.length * 100);
        track("quiz", { score, total: qs.length });
        const msg = pct === 100 ? "Beni benden iyi tanıyorsun." : pct >= 50 ? "Fena değil, ama daha çok buluşmamız lazım." : "Telafi buluşması şart.";
        box.append(el("p", { class: "score", text: `${score}/${qs.length}` }), el("p", { text: msg }),
          el("button", { class: "btn alt", onclick: () => { i = 0; score = 0; show(); } }, "Testi tekrar çöz"));
        return;
      }
      const cur = qs[i];
      box.append(el("p", { class: "quiz-step", text: `Soru ${i + 1} / ${qs.length}` }), el("p", { class: "quiz-q", text: cur.q }));
      const opts = el("div", { class: "opts" });
      cur.options.forEach((o, k) => opts.append(el("button", { class: "opt", onclick: e => {
        [...opts.children].forEach(b => b.disabled = true);
        opts.children[cur.answer].classList.add("right");
        if (k === cur.answer) score++; else e.currentTarget.classList.add("wrong");
        setTimeout(() => { i++; show(); }, 1100);
      } }, o)));
      box.append(opts);
    };
    show();
  }

  /* Bizim şarkımız */
  function renderSong(part, s) {
    head(part, s.kicker || "Bizim şarkımız", s.title || "Bunu her duyduğumda aklıma sen geliyorsun");
    const vinyl = el("div", { class: "vinyl" });
    part.append(vinyl, el("p", { class: "song-title", text: s.name || "" }), el("p", { class: "song-artist", text: s.artist || "" }));
    if (s.url) part.append(el("a", { class: "btn", href: s.url, target: "_blank", rel: "noopener", onclick: () => Music.stop() }, "▶ Şarkımızı aç"));
    onVisible(part, () => vinyl.classList.add("spin"));
  }

  /* Aşk ölçer */
  function renderMeter(part, m) {
    head(part, m.kicker || "Aşk ölçer", m.title || "Kalbe basılı tut");
    const id = "g" + Math.random().toString(36).slice(2, 7);
    const btn = el("button", { class: "meter", "aria-label": "Basılı tut" });
    btn.innerHTML = `<svg viewBox="0 0 100 92"><defs><clipPath id="${id}"><path d="M50 88 C20 66 2 48 2 28 2 13 14 2 28 2c9 0 17 5 22 12C55 7 63 2 72 2c14 0 26 11 26 26 0 20-18 38-48 60z"/></clipPath></defs>
      <path d="M50 88 C20 66 2 48 2 28 2 13 14 2 28 2c9 0 17 5 22 12C55 7 63 2 72 2c14 0 26 11 26 26 0 20-18 38-48 60z" fill="rgba(255,255,255,.08)" stroke="currentColor" stroke-opacity=".35" stroke-width="1.5"/>
      <rect clip-path="url(#${id})" x="0" y="92" width="100" height="92" fill="var(--accent)"/></svg>`;
    const rect = btn.querySelector("rect");
    const val = el("p", { class: "meter-val", text: "%0" });
    const out = el("p", { class: "muted", text: "" });
    let p = 0, holding = false, raf;
    const loop = () => {
      p = holding ? Math.min(100, p + 0.9) : Math.max(0, p - 1.6);
      rect.setAttribute("y", 92 - p * 0.92);
      val.textContent = p >= 100 ? "Sonsuz" : "%" + Math.round(p);
      if (p >= 100) { out.textContent = m.done || "Ölçek yetmedi. Seni bundan da çok seviyorum."; navigator.vibrate?.(60); holding = false; once("meter", () => track("meter")); return; }
      if (holding || p > 0) raf = requestAnimationFrame(loop);
    };
    const down = e => { e.preventDefault(); if (p >= 100) return; holding = true; cancelAnimationFrame(raf); loop(); };
    const up = () => { holding = false; };
    btn.addEventListener("pointerdown", down); btn.addEventListener("pointerup", up); btn.addEventListener("pointerleave", up); btn.addEventListener("pointercancel", up);
    btn.addEventListener("contextmenu", e => e.preventDefault());
    part.append(btn, val, out);
  }

  /* Aşk kuponları */
  function renderCoupons(part, c) {
    const items = Array.isArray(c) ? c : c.items;
    head(part, c.kicker || "Sana özel kuponlar", c.title || "İstediğin zaman kullan");
    const used = store.get("coupons", []);
    part.append(el("div", { class: "coupons" }, items.map((it, i) => {
      const card = el("div", { class: "coupon" + (used.includes(i) ? " used" : "") },
        el("span", { class: "ic", "aria-hidden": "true", text: it.icon || "🎟️" }),
        el("div", {}, el("h3", { text: it.title }), it.text ? el("p", { text: it.text }) : null));
      card.append(el("button", { onclick: () => {
        const u = store.get("coupons", []); if (!u.includes(i)) u.push(i);
        store.set("coupons", u); card.classList.add("used"); navigator.vibrate?.(40);
        track("coupon", { title: it.title });
      } }, "Kullan"));
      return card;
    })));
    part.append(el("p", { class: "muted small", text: c.note || "Kupona dokun, ekran görüntüsünü al ve bana göster." }));
  }

  /* Hayallerimiz */
  function renderDreams(part, d) {
    const items = Array.isArray(d) ? d : d.items;
    head(part, d.kicker || "Hayallerimiz", d.title || "Birlikte yapacaklarımız");
    const done = store.get("dreams", []);
    part.append(el("ul", { class: "dreams" }, items.map((txt, i) => {
      const cb = el("input", { type: "checkbox" }); cb.checked = done.includes(i);
      cb.addEventListener("change", () => {
        const s = new Set(store.get("dreams", [])); cb.checked ? s.add(i) : s.delete(i); store.set("dreams", [...s]);
        if (cb.checked) track("dream", { text: txt });
      });
      return el("li", {}, el("label", {}, cb, el("span", { text: txt })));
    })));
  }

  /* Kazı kazan */
  function renderScratch(part, s) {
    const text = typeof s === "string" ? s : s.text;
    head(part, s.kicker || "Kazı kazan", s.title || "Bir sürprizim daha var");
    const box = el("div", { class: "scratch" }, el("p", { text }));
    const cv = el("canvas", { "aria-label": "Parmağınla kazı" });
    box.append(cv);
    part.append(box, el("p", { class: "muted small", text: "Parmağınla kazı" }));
    const ctx = cv.getContext("2d");
    let cleared = false;
    const paint = () => {
      const r = box.getBoundingClientRect(), dpr = devicePixelRatio || 1;
      cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.scale(dpr, dpr);
      const st = getComputedStyle(document.body);
      const g = ctx.createLinearGradient(0, 0, r.width, r.height);
      g.addColorStop(0, st.getPropertyValue("--accent").trim()); g.addColorStop(1, st.getPropertyValue("--bg1").trim());
      ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
      ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = "600 20px Figtree, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("♥  Kazı  ♥", r.width / 2, r.height / 2 + 7);
      ctx.globalCompositeOperation = "destination-out";
    };
    onVisible(part, paint, 0.1);
    let drawing = false, last = null, moves = 0;
    const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const scratch = e => {
      if (!drawing || cleared) return;
      const [x, y] = pt(e);
      ctx.lineWidth = 38; ctx.lineCap = "round"; ctx.beginPath();
      ctx.moveTo(...(last || [x, y])); ctx.lineTo(x, y); ctx.stroke(); last = [x, y];
      if (++moves % 12 === 0) check();
    };
    const check = () => {
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data; let clear = 0;
      for (let i = 3; i < d.length; i += 64) if (d[i] === 0) clear++;
      if (clear / (d.length / 64) > 0.5) { cleared = true; once("scratch", () => track("scratch")); cv.style.opacity = 0; setTimeout(() => cv.remove(), 700); navigator.vibrate?.(80); }
    };
    cv.addEventListener("pointerdown", e => { drawing = true; last = null; cv.setPointerCapture(e.pointerId); scratch(e); });
    cv.addEventListener("pointermove", scratch);
    cv.addEventListener("pointerup", () => { drawing = false; last = null; });
  }

  /* Geri sayım */
  function renderCountdown(part, c) {
    const target = new Date(c.date);
    head(part, c.kicker || "Geri sayım", c.title || "Yıl dönümümüze kalan");
    const cells = ["gün","saat","dakika","saniye"].map(l => { const b = el("b"); return [b, el("div", { class: "tick" }, b, el("small", { text: l }))]; });
    part.append(el("div", { class: "ticks" }, cells.map(c => c[1])),
      el("p", { class: "since", text: trDate(target) }), c.note ? el("p", { class: "beats", text: c.note }) : null);
    const tick = () => {
      const sec = Math.max(0, Math.floor((target - Date.now()) / 1000));
      [Math.floor(sec / 86400), Math.floor(sec % 86400 / 3600), Math.floor(sec % 3600 / 60), sec % 60]
        .forEach((v, i) => cells[i][0].textContent = i ? pad(v) : v);
    };
    tick(); setInterval(tick, 1000);
  }

  /* Evet / Hayır */
  function renderQuestion(part, q) {
    head(part, q.kicker || "Son bir sorum var", q.text || "Sonsuza kadar benimle olur musun?");
    const yes = el("button", { class: "btn" }, (q.yes || "Evet") + " ♥");
    const no = el("button", { class: "btn alt no" }, q.no || "Hayır");
    const area = el("div", { class: "yn" }, yes, no);
    let n = 0;
    const flee = e => {
      e.preventDefault();
      const r = area.getBoundingClientRect();
      const x = (Math.random() - .5) * (r.width - 100), y = (Math.random() - .5) * (r.height - 50);
      no.style.transform = `translate(${x}px, ${y}px)`;
      if (++n === 4) no.textContent = q.noTease || "Emin misin?";
      if (n === 8) no.textContent = "Kaçamazsın 😄";
    };
    no.addEventListener("pointerenter", flee); no.addEventListener("pointerdown", flee); no.addEventListener("click", flee);
    yes.addEventListener("click", () => {
      area.replaceWith(el("p", { class: "yn-done", text: q.after || "Biliyordum ♥" }));
      track("yes", { noTries: n });
      burst(36);
    });
    part.append(area);
  }

  /* Mektup (daktilo) */
  function renderLetter(part, l) {
    const text = typeof l === "string" ? l : l.text;
    head(part, l.kicker || "Sana yazdığım", l.title || "Mektubum");
    const paper = el("div", { class: "letter", "aria-label": text });
    const out = el("span", { "aria-hidden": "true" }), caret = el("span", { class: "caret" });
    paper.append(out, caret);
    part.append(paper);
    if (C.from) part.append(el("p", { class: "sign", text: C.from }));
    onVisible(part, () => {
      if (reduced) { out.textContent = text; caret.remove(); return; }
      let i = 0;
      const step = () => {
        out.textContent = text.slice(0, ++i);
        if (i < text.length) setTimeout(step, /[.,!?\n]/.test(text[i - 1]) ? 220 : 38); else setTimeout(() => caret.remove(), 1500);
      };
      step();
    }, 0.3);
  }

  /* Final */
  function renderFinal(part, f) {
    part.classList.add("final");
    const text = typeof f === "string" ? f : f.text;
    part.append(el("h2", { text: text || "Seni seviyorum" }));
    if (f.sub) part.append(el("p", { class: "muted", text: f.sub }));
    part.append(el("button", { class: "btn alt", onclick: () => burst(40) }, "Bir kez daha ♥"));
    onVisible(part, () => { burst(60); once("final", () => track("final")); }, 0.6);
  }

  /* Cevap kutusu: sevgilin buradan sana mesaj yazar, admin panelinde görürsün */
  function renderReply(part, r) {
    r = typeof r === "object" && r ? r : {};
    head(part, r.kicker || "Sıra sende", r.title || "Bana bir şey yaz");
    const ta = el("textarea", { class: "reply-box", rows: "5", maxlength: "2000", placeholder: r.placeholder || "Aklından geçenleri yaz…", "aria-label": "Mesajın" });
    const status = el("p", { class: "muted small", role: "status" });
    const btn = el("button", { class: "btn" }, "Gönder ♥");
    btn.addEventListener("click", async () => {
      const text = ta.value.trim();
      if (!text) { status.textContent = "Önce bir şeyler yaz."; ta.focus(); return; }
      if (!server) { status.textContent = "Bu örnek sayfada mesaj gönderilmez."; return; }
      btn.disabled = true; status.textContent = "Gönderiliyor…";
      const ok = await track("reply", { text });
      if (ok) { ta.value = ""; status.textContent = r.sent || "Mesajın bana ulaştı ♥"; burst(20); }
      else status.textContent = "Gönderilemedi. İnternet bağlantını kontrol edip tekrar dene.";
      btn.disabled = false;
    });
    part.append(ta, btn, status);
  }

  function burst(count) {
    if (reduced) return;
    for (let i = 0; i < count; i++) setTimeout(() => {
      const h = el("span", { class: "rain-heart", text: "♥" });
      h.style.left = Math.random() * 100 + "vw";
      h.style.fontSize = 14 + Math.random() * 22 + "px";
      h.style.setProperty("--rot", (Math.random() * 120 - 60) + "deg");
      h.style.animationDuration = 2.6 + Math.random() * 2.4 + "s";
      document.body.append(h);
      h.addEventListener("animationend", () => h.remove());
    }, i * 60);
  }

  /* ---------- Müzik kutusu (WebAudio, dosya gerektirmez) ---------- */
  const Music = (() => {
    let ctx, timer, on = false, step = 0, ready = false;
    const btn = $("#musicBtn");
    // Özgün, basit bir müzik kutusu melodisi (Hz). 0 = es.
    const N = { C5:523.25, D5:587.33, E5:659.25, F5:698.46, G5:783.99, A5:880, B4:493.88, C6:1046.5, G4:392 };
    const mel = ["E5","G5","C6","G5","A5","G5","E5",0,"D5","F5","A5","F5","G5","F5","D5",0,
                 "C5","E5","G5","E5","F5","E5","D5","G4","C5","E5","G5","C6","B4","D5","C5",0].map(n => n ? N[n] : 0);
    const note = (f, t) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
      o.type = "sine"; o.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 4.01;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.015, t + 0.005); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      o.connect(g).connect(ctx.destination); o2.connect(g2).connect(ctx.destination);
      o.start(t); o2.start(t); o.stop(t + 1.7); o2.stop(t + 0.5);
    };
    const play = () => {
      const f = mel[step++ % mel.length];
      if (f) note(f, ctx.currentTime + 0.02);
    };
    function start() {
      if (ready || !C || C.music === false) return;
      ready = true; btn.hidden = false;
      if (C.musicAutoplay === false) return;
      toggle(true);
    }
    function toggle(force) {
      on = force ?? !on;
      btn.setAttribute("aria-pressed", on);
      if (on) {
        ctx ||= new (window.AudioContext || window.webkitAudioContext)();
        ctx.resume(); clearInterval(timer); timer = setInterval(play, 380);
      } else clearInterval(timer);
    }
    function stop() { if (on) toggle(false); }
    btn.addEventListener("click", () => toggle());
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
    return { start, stop };
  })();

  boot();
})();
