/* Emre & Şirin – çıkma teklifi ve ortak sayfa */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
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
  const ls = {
    get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const code = decodeURIComponent(location.pathname.split("/")[2] || "");

  const STATUSES = [
    ["musait", "💬", "Müsait"], ["uyuyor", "😴", "Uyuyor"], ["dusta", "🚿", "Duşta"], ["oyun", "🎮", "Oyun oynuyor"],
    ["yazilim", "💻", "Yazılım yazıyor"], ["okulda", "🏫", "Okulda"], ["ders", "📚", "Ders çalışıyor"],
    ["yemek", "🍽️", "Yemek yiyor"], ["disarida", "🚶", "Dışarıda"], ["mesgul", "⛔", "Meşgul"]
  ];

  let D = null;          // sunucudan gelen son durum
  let ver = null;
  let lastPing = 0;
  let tab = "biz";
  const other = () => (D.me === "him" ? "her" : "him");
  const nameOf = r => (r === "him" ? D.cfg.hisName : D.cfg.herName);

  /* ---------- API ---------- */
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

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 3200);
  }

  /* ---------- Kalp efektleri ---------- */
  function startSky() {
    if (reduced) return;
    const sky = $("#sky");
    const spawn = () => {
      if (document.hidden) return;
      const h = el("span", { class: "float-heart", text: "♥" });
      h.style.left = Math.random() * 100 + "vw"; h.style.fontSize = 8 + Math.random() * 14 + "px";
      h.style.animationDuration = 9 + Math.random() * 8 + "s";
      sky.append(h); h.addEventListener("animationend", () => h.remove());
    };
    for (let i = 0; i < 5; i++) setTimeout(spawn, i * 700);
    setInterval(spawn, 1600);
  }
  function rain(count = 50) {
    if (reduced) return;
    for (let i = 0; i < count; i++) setTimeout(() => {
      const h = el("span", { class: "rain-heart", text: ["♥", "💗", "💖", "💕"][i % 4] });
      h.style.left = Math.random() * 100 + "vw"; h.style.fontSize = 14 + Math.random() * 24 + "px";
      h.style.setProperty("--rot", (Math.random() * 120 - 60) + "deg");
      h.style.animationDuration = 2.6 + Math.random() * 2.4 + "s";
      document.body.append(h); h.addEventListener("animationend", () => h.remove());
    }, i * 55);
  }
  function burstFrom(x, y, n = 14) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const h = el("span", { class: "burst-heart", text: "♥" });
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110;
      h.style.left = x + "px"; h.style.top = y + "px"; h.style.fontSize = 14 + Math.random() * 16 + "px";
      h.style.setProperty("--dx", Math.cos(a) * d + "px"); h.style.setProperty("--dy", Math.sin(a) * d - 40 + "px");
      document.body.append(h); h.addEventListener("animationend", () => h.remove());
    }
  }

  /* ---------- Şarkı ---------- */
  let song = null;
  function ensureSong() {
    if (song || !D?.cfg.songUrl) return song;
    song = new Audio(D.cfg.songUrl); song.preload = "auto";
    const b = $("#musicBtn");
    song.addEventListener("play", () => b.setAttribute("aria-pressed", "true"));
    song.addEventListener("pause", () => b.setAttribute("aria-pressed", "false"));
    song.addEventListener("ended", () => b.setAttribute("aria-pressed", "false"));
    return song;
  }
  $("#musicBtn").addEventListener("click", () => { const s = ensureSong(); if (!s) return; s.paused ? s.play().catch(() => {}) : s.pause(); });

  /* ---------- Başlangıç ---------- */
  async function boot() {
    startSky();
    if (!code) return fail("Linkin tamamını açtığından emin ol.");
    try { D = await get(true); ver = D.v; }
    catch (e) {
      return fail(e.status === 404 ? "Bu link geçersiz. Sana gönderilen linkin tamamını aç." :
        e.status === 503 ? "Sayfa henüz hazır değil, biraz sonra tekrar dene." : "İnternet bağlantını kontrol edip sayfayı yenile.");
    }
    $("#loading").hidden = true;
    document.title = D.me === "her" ? `${D.cfg.hisName}'den sana 💌` : `${D.cfg.hisName} & ${D.cfg.herName}`;
    if (D.me === "her" && !D.answer) { post("opened").catch(() => {}); intro(); }
    else showHome();
  }
  function fail(msg) { $("#loading").hidden = true; $("#error").hidden = false; $("#errorText").textContent = msg; }

  /* ---------- 1) Selam ---------- */
  async function intro() {
    const s = $("#intro"); s.hidden = false;
    const g = $("#greet");
    // Harf harf yazılır
    const text = D.cfg.greet;
    g.setAttribute("aria-label", text);
    [...text].forEach((ch, i) => {
      const sp = el("span", { class: "letter", "aria-hidden": "true", text: ch === " " ? "\u00a0" : ch });
      sp.style.animationDelay = (reduced ? 0 : i * 70) + "ms"; g.append(sp);
    });
    await sleep(reduced ? 0 : text.length * 70 + 500);
    $("#sub").textContent = D.cfg.sub; $("#sub").classList.add("in");
    await sleep(reduced ? 0 : 1100);
    const nb = $("#nextBtn"); nb.textContent = D.cfg.nextBtn; nb.hidden = false;
    requestAnimationFrame(() => nb.classList.add("in"));
    nb.addEventListener("click", () => { ensureSong(); s.hidden = true; ask(); }, { once: true });
  }

  /* ---------- 2) Teklif ---------- */
  function ask() {
    const s = $("#ask"); s.hidden = false;
    const q = $("#question"); q.setAttribute("aria-label", D.cfg.question);
    D.cfg.question.split(" ").forEach((w, i) => {
      const sp = el("span", { class: "word", "aria-hidden": "true", text: w });
      sp.style.animationDelay = (reduced ? 0 : 300 + i * 260) + "ms";
      q.append(sp, " ");
    });
    const yes = $("#yesBtn"), no = $("#noBtn"), tease = $("#tease");
    yes.textContent = D.cfg.yes + " 💖"; no.textContent = D.cfg.no;
    let tries = 0;

    // "Hayır" her dokunuşta ekranın başka bir yerine kaçar, "Evet" büyür
    let lastFlee = 0;
    const flee = e => {
      e.preventDefault(); e.stopPropagation();
      // Dokunmada pointerdown + click birlikte gelir; tek basış say
      if (Date.now() - lastFlee < 450) return;
      lastFlee = Date.now();
      tries++;
      const r = no.getBoundingClientRect();
      if (!no.classList.contains("free")) { no.style.left = r.left + "px"; no.style.top = r.top + "px"; no.classList.add("free"); no.offsetWidth; }
      const yr = yes.getBoundingClientRect();
      const pad = 16, w = r.width, h = r.height;
      const maxX = innerWidth - w - pad, maxY = innerHeight - h - pad;
      let x, y, n = 0;
      do {
        x = pad + Math.random() * Math.max(0, maxX - pad);
        y = pad + Math.random() * Math.max(0, maxY - pad);
        n++;
      } while (n < 30 && (
        (x < yr.right + 20 && x + w > yr.left - 20 && y < yr.bottom + 20 && y + h > yr.top - 20) || // Evet'in üstüne gelmesin
        (Math.abs(x - r.left) < 80 && Math.abs(y - r.top) < 60)                                     // yerinde kalmasın
      ));
      no.style.left = x + "px"; no.style.top = y + "px";
      const t = D.cfg.teases.length ? D.cfg.teases[(tries - 1) % D.cfg.teases.length] : "";
      tease.textContent = t;
      yes.style.setProperty("--grow", Math.min(1.7, 1 + tries * 0.08).toFixed(2));
      navigator.vibrate?.(30);
    };
    no.addEventListener("pointerdown", flee);
    no.addEventListener("click", flee);
    no.addEventListener("mouseenter", e => { if (matchMedia("(hover:hover)").matches) flee(e); });
    no.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") flee(e); });

    yes.addEventListener("click", async () => {
      yes.disabled = true;
      const sng = ensureSong(); if (sng) { sng.currentTime = 0; sng.play().catch(() => {}); $("#musicBtn").hidden = false; }
      no.remove();
      post("answer", { noTries: tries }).catch(() => toast("Cevabın kaydedilemedi, internetini kontrol et."));
      navigator.vibrate?.([60, 40, 120]);
      s.hidden = true; yay();
    }, { once: true });
  }

  /* ---------- 3) Evet ---------- */
  function yay() {
    const s = $("#yay"); s.hidden = false;
    $("#yayTitle").textContent = D.cfg.yayTitle;
    $("#yayText").textContent = D.cfg.yayText;
    $("#okBtn").textContent = D.cfg.okBtn;
    rain(70);
    $("#okBtn").addEventListener("click", async () => {
      s.hidden = true;
      try { D = await get(true); ver = D.v; } catch {}
      showHome();
    }, { once: true });
  }

  /* ---------- 4) Ana sayfa ---------- */
  let homeReady = false;
  function showHome() {
    $("#home").hidden = false;
    if (D.cfg.songUrl) $("#musicBtn").hidden = false;
    if (!homeReady) { homeReady = true; setupHome(); }
    render(); markSeenMsgs(true);
    schedule(0);
  }

  function setupHome() {
    $("#homeTitle").textContent = `${D.cfg.hisName} & ${D.cfg.herName}`;
    // Sekmeler
    $$(".tabbar button").forEach(b => b.addEventListener("click", () => openTab(b.dataset.p)));
    // Kalp
    $("#heartBtn").addEventListener("click", e => sendHeart(e.clientX, e.clientY));
    $("#chatHeart").addEventListener("click", e => sendHeart(e.clientX, e.clientY));
    // Sevgi
    const lr = $("#loveRange"), lo = $("#loveOut");
    let loveT;
    lr.addEventListener("input", () => {
      lo.textContent = "%" + lr.value;
      clearTimeout(loveT); loveT = setTimeout(() => post("love", { value: +lr.value }).then(() => schedule(0)).catch(e => toast(e.message)), 500);
    });
    // Mesaj
    const ta = $("#chatInput");
    ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(120, ta.scrollHeight) + "px"; });
    ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && matchMedia("(hover:hover)").matches) { e.preventDefault(); $("#chatForm").requestSubmit(); } });
    $("#chatForm").addEventListener("submit", async e => {
      e.preventDefault();
      const text = ta.value.trim(); if (!text) return;
      ta.value = ""; ta.style.height = "auto";
      pending.push({ id: "p" + Date.now(), from: D.me, type: "msg", text, ts: Date.now(), pending: true }); drawChat(true);
      try { await post("msg", { text }); } catch (err) { toast(err.message); ta.value = text; }
      pending = []; schedule(0);
    });
    // Durum
    $("#statusGrid").append(...STATUSES.map(([k, ic, l]) => el("button", { role: "radio", "aria-checked": "false", "data-k": k, onclick: () => setStatus(k) }, el("span", { text: ic }), l)));
    $("#customStatus").addEventListener("submit", e => { e.preventDefault(); const t = $("#customText").value.trim(); if (t) setStatus("ozel", t); });
    // Şarj
    setupBattery();
    // Konum
    setupLocation();
    // Görünürlük
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { lastPing = 0; schedule(0); } });
  }

  function openTab(p) {
    tab = p;
    $$(".tabbar button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.p === p)));
    $$(".page").forEach(s => s.hidden = s.id !== "p-" + p);
    if (p === "chat") { drawChat(true); markSeenMsgs(); }
    if (p === "map") setTimeout(drawMap, 50);
    scrollTo(0, p === "chat" ? document.body.scrollHeight : 0);
    schedule(0);
  }

  async function sendHeart(x, y) {
    burstFrom(x || innerWidth / 2, y || innerHeight / 2);
    $("#heartBtn").classList.add("hit"); setTimeout(() => $("#heartBtn").classList.remove("hit"), 150);
    navigator.vibrate?.(25);
    D.hearts[D.me]++; drawHearts();
    try { await post("heart"); schedule(0); } catch (e) { toast(e.message); }
  }

  async function setStatus(k, text = "") {
    const s = D.state[D.me]; s.status = k; s.statusText = text; s.statusAt = Date.now();
    drawStatusGrid(); drawPeople();
    try { await post("status", { status: k, text }); toast("Durumun güncellendi"); if (k === "ozel") $("#customText").value = ""; schedule(0); }
    catch (e) { toast(e.message); }
  }

  /* ---------- Çizim ---------- */
  function render() {
    drawBanner(); drawPeople(); drawHearts(); drawLove(); drawStatusGrid(); drawBatteryForm();
    drawChat(); drawUnread(); if (tab === "map") drawMap(); drawDistance();
    if (D.cfg.songUrl) $("#musicBtn").hidden = false;
  }

  const dayDiff = ts => Math.floor((Date.now() - ts) / 86400000);
  const hm = ts => new Date(ts).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  const dateTr = ts => new Date(ts).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

  function drawBanner() {
    const b = $("#answerBanner"), a = D.answer, her = D.cfg.herName;
    if (a) {
      const days = dayDiff(a.at);
      b.textContent = days < 1 ? "Bugün birlikteyiz 💞" : `${days} gündür birlikteyiz 💞`;
      if (D.me === "him" && a.noTries) b.textContent += ` · “Hayır”a ${a.noTries} kez basmaya çalıştı 😄`;
      b.hidden = false;
    } else if (D.me === "him") {
      b.textContent = D.opened ? `${her} sayfayı açtı (${hm(D.opened)}), henüz cevap vermedi 👀` : `${her} henüz sayfayı açmadı`;
      b.hidden = false;
    } else b.hidden = true;
  }

  function presence(r) {
    const t = D.seen[r];
    if (!t) return ["Henüz girmedi", false];
    const s = (Date.now() - t) / 1000;
    if (s < 75) return ["Çevrimiçi", true];
    if (s < 3600) return [`${Math.max(1, Math.round(s / 60))} dk önce aktifti`, false];
    if (s < 86400) return [`${Math.round(s / 3600)} saat önce aktifti`, false];
    return [`${dateTr(t)} aktifti`, false];
  }

  function personCard(r, isMe) {
    const st = D.state[r], nm = nameOf(r), [pt, on] = presence(r);
    const s = STATUSES.find(x => x[0] === st.status);
    const chip = st.status === "ozel" && st.statusText ? el("span", { class: "chip" }, el("span", { text: st.statusText }))
      : s ? el("span", { class: "chip", title: st.statusAt ? hm(st.statusAt) : null }, el("span", { text: s[1] }), el("span", { text: s[2] }))
      : el("span", { class: "chip", style: "opacity:.7" }, el("span", { text: isMe ? "Durum seç" : "Durum yok" }));
    if (isMe && !s && st.status !== "ozel") chip.addEventListener("click", () => openTab("me"));
    let bat = null;
    if (st.battery != null) {
      const fresh = st.batteryAt && Date.now() - st.batteryAt < 6 * 3600e3;
      bat = el("span", { class: "bat" + (st.battery <= 20 ? " low" : ""), title: st.batteryAt ? `Güncelleme: ${hm(st.batteryAt)}` : null },
        el("i", {}, el("b", { style: `width:${Math.max(4, st.battery) * 0.82}%` })),
        `%${st.battery}${st.charging ? " ⚡" : ""}${fresh ? "" : " ·eski"}`);
    }
    return [
      el("div", { class: "avatar", "aria-hidden": "true" }, (nm || "?")[0], el("i", { class: "dot" + (on ? " on" : "") })),
      el("div", { class: "nm", text: isMe ? `${nm} (sen)` : nm }),
      el("div", { class: "act", text: isMe ? "Çevrimiçi" : pt }),
      chip, bat
    ];
  }

  function drawPeople() {
    $("#card-me").replaceChildren(...personCard(D.me, true).filter(Boolean));
    $("#card-other").replaceChildren(...personCard(other(), false).filter(Boolean));
    const dist = distanceKm();
    $("#between").replaceChildren(...[el("span", { class: "h", text: "💞" }), dist != null ? el("span", { text: fmtKm(dist) }) : null].filter(Boolean));
  }

  function drawHearts() {
    const o = D.cfg[other() === "him" ? "hisName" : "herName"];
    $("#heartStats").textContent = `Sen ${D.hearts[D.me]} kalp attın · ${o} sana ${D.hearts[other()]} kalp attı`;
  }

  
  function drawLove() {
    const mine = D.state[D.me].love, theirs = D.state[other()].love, o = nameOf(other());
    const lr = $("#loveRange");
    if (document.activeElement !== lr) { lr.value = mine ?? 100; $("#loveOut").textContent = "%" + lr.value; }
    const box = $("#loveOther"); box.replaceChildren();
    if (theirs == null) box.append(el("span", { class: "muted", text: `${o} henüz ölçmedi` }));
    else box.append(theirs >= 100 ? `${o} seni sonsuz seviyor 💖` : `${o} seni %${theirs} seviyor`, el("div", { class: "bar" }, el("b", { style: `width:${theirs}%` })));
  }

  function drawStatusGrid() {
    const cur = D.state[D.me].status;
    $$("#statusGrid button").forEach(b => b.setAttribute("aria-checked", String(b.dataset.k === cur)));
  }

  /* Sohbet */
  let pending = [];
  let lastMsgKey = "";
  let knownIds = null;
  function drawChat(force) {
    const msgs = [...D.msgs, ...pending];
    const key = msgs.length + ":" + (msgs[msgs.length - 1]?.id || "") + ":" + D.read[other()];
    // Yeni gelenler için bildirim
    if (knownIds) {
      for (const m of D.msgs) if (!knownIds.has(m.id) && m.from !== D.me) incoming(m);
    }
    knownIds = new Set(D.msgs.map(m => m.id));
    if (!force && key === lastMsgKey) return;
    lastMsgKey = key;
    const list = $("#chat");
    const nearBottom = innerHeight + scrollY >= document.body.scrollHeight - 140;
    list.replaceChildren();
    if (!msgs.length) list.append(el("li", { class: "sys", text: `Henüz mesaj yok. İlk mesajı sen yaz 💌` }));
    let lastDay = "";
    for (const m of msgs) {
      const day = new Date(m.ts).toDateString();
      if (day !== lastDay) {
        lastDay = day;
        const today = new Date().toDateString() === day, yest = new Date(Date.now() - 86400000).toDateString() === day;
        list.append(el("li", { class: "day", text: today ? "Bugün" : yest ? "Dün" : dateTr(m.ts) }));
      }
      const mine = m.from === D.me;
      if (m.type === "yes") list.append(el("li", { class: "sys", text: `💍 ${D.cfg.herName} “Evet” dedi! · ${hm(m.ts)}` }));
      else if (m.type === "heart") list.append(el("li", { class: `bubble heart ${mine ? "mine" : "theirs"}`, "aria-label": `${nameOf(m.from)} kalp attı` }, "💗", el("time", { text: hm(m.ts) })));
      else list.append(el("li", { class: `bubble ${mine ? "mine" : "theirs"}`, style: m.pending ? "opacity:.6" : null }, m.text, el("time", { text: m.pending ? "gönderiliyor…" : hm(m.ts) })));
    }
    const lastMine = [...D.msgs].reverse().find(m => m.from === D.me && m.type !== "yes");
    if (lastMine && D.read[other()] >= lastMine.ts && msgs[msgs.length - 1] === lastMine) list.append(el("li", { class: "seen", text: "Görüldü" }));
    if (tab === "chat" && (force || nearBottom)) requestAnimationFrame(() => scrollTo(0, document.body.scrollHeight));
  }

  function incoming(m) {
    const who = nameOf(m.from);
    if (m.type === "heart") { burstFrom(innerWidth / 2, innerHeight / 2, 22); navigator.vibrate?.([30, 50, 30]); toast(`${who} sana kalp attı 💗`); }
    else if (m.type === "yes") { rain(60); toast(`${who} “Evet” dedi! 💍`); }
    else if (tab !== "chat" || document.hidden) { toast(`${who}: ${m.text.slice(0, 60)}`); navigator.vibrate?.(40); }
  }

  function unreadCount() { return D.msgs.filter(m => m.from !== D.me && m.ts > D.read[D.me]).length; }
  function drawUnread() { const n = unreadCount(), b = $("#unread"); b.hidden = !n; b.textContent = n > 9 ? "9+" : n; }
  function markSeenMsgs(silent) {
    if (tab !== "chat" || document.hidden) return;
    const lastTheirs = [...D.msgs].reverse().find(m => m.from !== D.me);
    if (lastTheirs && lastTheirs.ts > D.read[D.me]) {
      D.read[D.me] = lastTheirs.ts; drawUnread();
      post("read", { upTo: lastTheirs.ts }).catch(() => {});
    }
  }

  /* Şarj */
  let batAuto = false;
  async function setupBattery() {
    const range = $("#batRange"), out = $("#batOut");
    range.addEventListener("input", () => out.textContent = "%" + range.value);
    $("#batSave").addEventListener("click", async () => {
      try { await post("battery", { level: +range.value, charging: $("#batCharging").checked }); toast("Şarjın güncellendi"); schedule(0); }
      catch (e) { toast(e.message); }
    });
    if (!navigator.getBattery) return; // iPhone'da yok, elle girilir
    try {
      const bat = await navigator.getBattery();
      batAuto = true; $("#batteryAutoNote").hidden = false;
      let lastSent = -1, lastCh = null;
      const push = () => {
        const lvl = Math.round(bat.level * 100);
        range.value = lvl; out.textContent = "%" + lvl; $("#batCharging").checked = bat.charging;
        if (lvl === lastSent && bat.charging === lastCh) return;
        lastSent = lvl; lastCh = bat.charging;
        post("battery", { level: lvl, charging: bat.charging, auto: true }).catch(() => {});
      };
      push();
      bat.addEventListener("levelchange", push); bat.addEventListener("chargingchange", push);
      setInterval(() => { lastSent = -1; push(); }, 10 * 60e3); // arada bir tazele
    } catch {}
  }
  function drawBatteryForm() {
    if (batAuto) return;
    const st = D.state[D.me], range = $("#batRange");
    if (st.battery != null && document.activeElement !== range && !drawBatteryForm.touched) {
      range.value = st.battery; $("#batOut").textContent = "%" + st.battery; $("#batCharging").checked = st.charging;
    }
  }
  $("#batRange").addEventListener("pointerdown", () => drawBatteryForm.touched = true);

  /* Konum: sadece açıkça izin verilirse ve sayfa açıkken paylaşılır */
  let watchId = null, lastSentLoc = null, map = null, markers = {};
  function setupLocation() {
    const tg = $("#locToggle");
    tg.checked = !!ls.get("biz-loc-on");
    tg.addEventListener("change", () => tg.checked ? startLoc() : stopLoc(true));
    if (tg.checked) startLoc();
  }
  function startLoc() {
    const tg = $("#locToggle"), st = $("#locStatus");
    if (!navigator.geolocation) { st.textContent = "Bu tarayıcı konum paylaşmayı desteklemiyor."; tg.checked = false; return; }
    ls.set("biz-loc-on", true);
    st.textContent = "Konum alınıyor…";
    watchId = navigator.geolocation.watchPosition(p => {
      const { latitude: lat, longitude: lng, accuracy: acc } = p.coords;
      const now = Date.now();
      const moved = lastSentLoc ? haversine(lat, lng, lastSentLoc.lat, lastSentLoc.lng) * 1000 : Infinity;
      if (!lastSentLoc || moved > 40 || now - lastSentLoc.at > 90e3) {
        lastSentLoc = { lat, lng, at: now };
        D.state[D.me].loc = { lat, lng, acc, at: now };
        post("location", { lat, lng, acc }).then(() => schedule(0)).catch(() => {});
        drawDistance(); if (tab === "map") drawMap(); drawPeople();
      }
      st.textContent = `Konumun paylaşılıyor · son güncelleme ${hm(now)}`;
    }, err => {
      st.textContent = err.code === 1 ? "Konum izni verilmedi. Tarayıcı ayarlarından bu siteye konum izni verebilirsin." : "Konum alınamadı, açık alanda tekrar dene.";
      if (err.code === 1) { tg.checked = false; stopLoc(false); }
    }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 25000 });
  }
  function stopLoc(tell) {
    if (watchId != null) navigator.geolocation.clearWatch(watchId);
    watchId = null; lastSentLoc = null; ls.set("biz-loc-on", false);
    if (tell) { D.state[D.me].loc = null; post("location", { off: true }).then(() => schedule(0)).catch(() => {}); $("#locStatus").textContent = "Konum paylaşımı kapalı."; drawMap(); drawDistance(); drawPeople(); }
  }

  function haversine(a, b, c, d) {
    const R = 6371, toR = x => x * Math.PI / 180;
    const dLat = toR(c - a), dLng = toR(d - b);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a)) * Math.cos(toR(c)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function distanceKm() {
    const a = D.state.him.loc, b = D.state.her.loc;
    return a && b ? haversine(a.lat, a.lng, b.lat, b.lng) : null;
  }
  const fmtKm = km => km < 1 ? `${Math.round(km * 1000)} m` : `${km.toLocaleString("tr-TR", { maximumFractionDigits: km < 10 ? 1 : 0 })} km`;
  function drawDistance() {
    const km = distanceKm(), o = nameOf(other());
    const otherLoc = D.state[other()].loc;
    $("#distance").textContent = km != null ? `Aranızda ${fmtKm(km)} var 💞` :
      !otherLoc ? `${o} konumunu paylaşmıyor` : "Senin konumun kapalı";
  }
  function drawMap() {
    const box = $("#map");
    const pts = ["him", "her"].map(r => [r, D.state[r].loc]).filter(([, l]) => l);
    if (!window.L) { box.replaceChildren(el("div", { class: "empty", text: "Harita yüklenemedi. İnternet bağlantını kontrol et." })); map = null; return; }
    if (!pts.length) { if (map) { map.remove(); map = null; markers = {}; } box.replaceChildren(el("div", { class: "empty", text: "Henüz paylaşılan konum yok. Konumunu paylaşmak için yukarıdaki anahtarı aç." })); return; }
    if (!map) {
      box.replaceChildren();
      map = L.map(box, { zoomControl: true, attributionControl: true });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
      markers = {};
    }
    for (const r of ["him", "her"]) {
      const l = D.state[r].loc;
      if (!l) { if (markers[r]) { markers[r].remove(); delete markers[r]; } continue; }
      const color = r === D.me ? "#ff6f9c" : "#ffd1dc";
      const icon = L.divIcon({ className: "", html: `<div class="pin" style="background:${color}"><b>${(nameOf(r) || "?")[0]}</b></div>`, iconSize: [40, 40], iconAnchor: [20, 40] });
      const label = `${nameOf(r)} · ${hm(l.at)}`;
      if (markers[r]) markers[r].setLatLng([l.lat, l.lng]).setTooltipContent(label);
      else markers[r] = L.marker([l.lat, l.lng], { icon }).addTo(map).bindTooltip(label);
    }
    const ll = pts.map(([, l]) => [l.lat, l.lng]);
    if (!drawMap.fitted || drawMap.fitted !== ll.length) {
      drawMap.fitted = ll.length;
      ll.length === 1 ? map.setView(ll[0], 15) : map.fitBounds(ll, { padding: [50, 50], maxZoom: 16 });
    }
    setTimeout(() => map && map.invalidateSize(), 60);
  }

  /* ---------- Güncelleme döngüsü ---------- */
  let timer = null, busy = false;
  function schedule(ms) {
    clearTimeout(timer);
    timer = setTimeout(tick, ms ?? (tab === "chat" ? 3000 : 6000));
  }
  async function tick() {
    if (document.hidden) return; // görünür olunca yeniden başlar
    if (busy) return schedule(500);
    busy = true;
    try {
      const d = await get(false);
      if (d.same) { D.seen = d.seen; drawPeople(); }
      else {
        D = d; ver = d.v; render(); markSeenMsgs();
      }
    } catch (e) { /* ağ hatası: bir sonraki turda tekrar dener */ }
    busy = false;
    schedule();
  }
  setInterval(() => { if (D && homeReady && !document.hidden) drawPeople(); }, 30000);

  boot();
})();
