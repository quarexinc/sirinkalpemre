/* Şirin Kalp – yönetim paneli */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "value") n.value = v;
      else if (k === "checked") n.checked = !!v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid.nodeType ? kid : document.createTextNode(kid));
    return n;
  };
  const ls = {
    get(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} }
  };

  /* ---------- Sabitler ---------- */
  const THEMES = [
    ["romantik", "Romantik", "#c2255c"], ["gece", "Gece Mavisi", "#3b5bdb"],
    ["lila", "Pastel Lila", "#9775fa"], ["siyah-altin", "Siyah & Altın", "#c9a227"]
  ];
  const themeColor = t => (THEMES.find(x => x[0] === t) || THEMES[0])[2];

  const EVENTS = {
    open: ["👀", "Siteyi açtı"],
    unlock: ["🔓", "Şifreyi doğru girdi"],
    wrong_pin: ["🔒", "Yanlış şifre denedi"],
    envelope: ["💌", "Zarfı açtı"],
    yes: ["💍", "“Evet” dedi", d => d.noTries ? `“Hayır”a ${d.noTries} kez basmaya çalıştı` : ""],
    quiz: ["🧠", "Testi bitirdi", d => `${d.score}/${d.total} doğru`],
    coupon: ["🎟️", "Kupon kullandı", d => d.title || ""],
    dream: ["🌍", "Bir hayali işaretledi", d => d.text || ""],
    meter: ["❤️", "Aşk ölçeri doldurdu"],
    scratch: ["🪙", "Kazı kazanı açtı"],
    final: ["🎆", "Sitenin sonuna kadar baktı"],
    reply: ["💬", "Sana mesaj yazdı", d => d.text || ""]
  };

  // Düzenlenebilir bölümler. type: fields | list | strings | gallery | quiz
  const SECTIONS = [
    { key: "envelope", label: "Açılan zarf", hint: "Şifreden sonra açılan mektup zarfı", type: "fields", fields: [
      { k: "note", l: "Zarftan çıkan kartın yazısı", ph: "Seni seviyorum ♥" },
      { k: "sub", l: "İsmin altındaki yazı", ph: "Senin için küçük bir şey hazırladım" },
      { k: "top", l: "En üstteki küçük yazı", ph: "Sana bir mektup var" }] },
    { key: "counter", label: "Tanışma sayacı", hint: "Kaç gündür birliktesiniz, canlı akar", type: "fields", fields: [
      { k: "since", l: "Tanıştığınız tarih ve saat", t: "datetime" },
      { k: "kicker", l: "Üst yazı", ph: "Seninle tanışalı" }] },
    { key: "gallery", label: "Fotoğraf galerisi", hint: "Polaroid fotoğraflar ve kısa notlar", type: "gallery" },
    { key: "timeline", label: "Anılarınız", hint: "İlk tanışma, ilk buluşma…", type: "list", cols: "c3b", fields: [
      { k: "date", l: "Tarih", ph: "17 Haziran 2023" }, { k: "title", l: "Başlık", ph: "İlk tanıştığımız gün" },
      { k: "text", l: "Açıklama", ph: "Kısa bir not", t: "textarea", full: true }], blank: { date: "", title: "", text: "" } },
    { key: "reasons", label: "Seni sevmemin nedenleri", hint: "Dokundukça açılan kartlar (çift sayı güzel durur)", type: "strings", ph: "Gülüşün" },
    { key: "quiz", label: "Beni ne kadar tanıyorsun?", hint: "Soruları sen yaz, doğru cevabı işaretle", type: "quiz" },
    { key: "song", label: "Bizim şarkımız", hint: "Dönen plak ve şarkının linki", type: "fields", fields: [
      { k: "name", l: "Şarkının adı" }, { k: "artist", l: "Sanatçı" },
      { k: "url", l: "Şarkı linki (Spotify, YouTube…)", t: "url", ph: "https://open.spotify.com/track/..." }] },
    { key: "meter", label: "Aşk ölçer", hint: "Kalbe basılı tuttukça doluyor", type: "fields", fields: [
      { k: "done", l: "Dolunca çıkan yazı", ph: "Ölçek yetmedi. Seni bundan da çok seviyorum." }] },
    { key: "coupons", label: "Aşk kuponları", hint: "Kullanınca “Kullanıldı” damgası çıkar", type: "list", cols: "c3", fields: [
      { k: "icon", l: "Emoji", ph: "☕" }, { k: "title", l: "Kupon", ph: "1 kahvaltı" }, { k: "text", l: "Alt yazı", ph: "Ben hazırlıyorum" }],
      blank: { icon: "🎟️", title: "", text: "" } },
    { key: "dreams", label: "Hayallerimiz", hint: "Birlikte yapmak istedikleriniz, işaretlenebilir", type: "strings", ph: "Kapadokya'da balona binmek" },
    { key: "scratch", label: "Kazı kazan", hint: "Parmakla kazıyınca çıkan sürpriz", type: "fields", fields: [
      { k: "text", l: "Gizli sürpriz", ph: "Hafta sonu bavulunu hazırla, kaçıyoruz! ✈️" }] },
    { key: "countdown", label: "Geri sayım", hint: "Yıl dönümüne ya da özel bir güne kalan süre", type: "fields", fields: [
      { k: "title", l: "Başlık", ph: "Yıl dönümümüze kalan" }, { k: "date", l: "Tarih ve saat", t: "datetime" },
      { k: "note", l: "Alt not", ph: "Şimdiden planlarım var 😌" }] },
    { key: "question", label: "“Benimle olur musun?” sorusu", hint: "“Hayır” butonu kaçar", type: "fields", grid: true, fields: [
      { k: "text", l: "Soru", ph: "Sonsuza kadar benimle olur musun?", full: true },
      { k: "yes", l: "Evet butonu", ph: "Evet" }, { k: "no", l: "Hayır butonu", ph: "Hayır" },
      { k: "after", l: "“Evet”ten sonra çıkan yazı", ph: "Biliyordum ♥", full: true }] },
    { key: "letter", label: "Mektup", hint: "Daktilo efektiyle yazılır, altına senin adın gelir", type: "fields", fields: [
      { k: "text", l: "Mektubun", t: "textarea", ph: "Sevgili …" }] },
    { key: "reply", label: "Cevap kutusu", hint: "Sevgilin buradan mesaj yazar, “Mesajlar” sekmesinde görürsün", type: "fields", fields: [
      { k: "title", l: "Başlık", ph: "Bana bir şey yaz" }, { k: "placeholder", l: "Kutunun içindeki yazı", ph: "Aklından geçenleri yaz…" },
      { k: "sent", l: "Gönderince çıkan yazı", ph: "Mesajın bana ulaştı ♥" }] },
    { key: "final", label: "Final", hint: "Kalp yağmuru ve son mesajın", type: "fields", fields: [
      { k: "text", l: "Büyük yazı", ph: "Seni seviyorum" }, { k: "sub", l: "Alt yazı", ph: "Bu sayfa hep burada, istediğin zaman geri dön." }] }
  ];
  const ARRAY_KEYS = new Set(["gallery", "timeline", "reasons", "quiz", "coupons", "dreams"]);
  const STRING_KEYS = new Set(["scratch", "letter", "final"]); // eski dosyalarda düz yazı olabilir

  function newSiteDefaults() {
    const nextYear = new Date(); nextYear.setFullYear(nextYear.getFullYear() + 1);
    return {
      theme: "romantik", to: "", from: "", pageTitle: "", pin: "", pinHint: "İpucu: tanıştığımız gün (GGAA)", music: true,
      envelope: { note: "Seni seviyorum ♥", sub: "Senin için küçük bir şey hazırladım" },
      counter: { since: "" },
      gallery: [],
      timeline: [{ date: "", title: "İlk tanıştığımız gün", text: "" }, { date: "", title: "İlk buluşmamız", text: "" }],
      reasons: ["Gülüşün", "Beni benden iyi tanıman", "Kahkahan", "Sabah sesin"],
      quiz: [{ q: "İlk buluşmamızda ne içtik?", options: ["", "", ""], answer: 0 }],
      song: { name: "", artist: "", url: "" },
      meter: { done: "Ölçek yetmedi. Seni bundan da çok seviyorum." },
      coupons: [{ icon: "☕", title: "1 kahvaltı", text: "Ben hazırlıyorum" }, { icon: "🎬", title: "Film gecesi", text: "Filmi sen seçiyorsun" }],
      dreams: ["Kapadokya'da balona binmek"],
      scratch: { text: "" },
      countdown: { title: "Yıl dönümümüze kalan", date: "", note: "" },
      question: { text: "Sonsuza kadar benimle olur musun?", yes: "Evet", no: "Hayır", after: "Biliyordum ♥" },
      letter: { text: "" },
      reply: { title: "Bana bir şey yaz" },
      final: { text: "Seni seviyorum", sub: "Bu sayfa hep burada, istediğin zaman geri dön." }
    };
  }

  /* ---------- Durum ---------- */
  let token = ls.get("sk-admin-token");
  let sites = [];
  let cur = null; // { slug, isNew, draft, on:{key:bool}, events }
  let dirty = false;

  /* ---------- API ---------- */
  async function api(path, { method = "GET", data } = {}) {
    const r = await fetch(path, {
      method, cache: "no-store",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: data ? JSON.stringify(data) : undefined
    });
    let j = {}; try { j = await r.json(); } catch {}
    if (r.status === 401 && path !== "/api/admin/login") { logout(); throw new Error(j.error || "Oturum kapandı"); }
    if (!r.ok) throw new Error(j.error || `Hata (${r.status})`);
    return j;
  }

  function toast(msg, bad = false) {
    const t = $("#toast"); t.textContent = msg; t.className = "toast" + (bad ? " bad" : ""); t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, bad ? 5000 : 2600);
  }

  /* ---------- Giriş ---------- */
  function showLogin() { $("#app").hidden = true; $("#login").hidden = false; $("#pw").focus(); }
  function logout() { token = null; ls.del("sk-admin-token"); showLogin(); }
  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = e.submitter || $("#loginForm button"); btn.disabled = true; $("#loginErr").textContent = "";
    try {
      const { token: t } = await api("/api/admin/login", { method: "POST", data: { password: $("#pw").value } });
      token = t; ls.set("sk-admin-token", t); $("#pw").value = ""; start();
    } catch (err) { $("#loginErr").textContent = err.message; }
    btn.disabled = false;
  });
  $("#logout").addEventListener("click", () => { if (!dirty || confirm("Kaydedilmemiş değişiklikler var. Çıkılsın mı?")) { dirty = false; logout(); } });

  async function start() {
    $("#login").hidden = true; $("#app").hidden = false;
    await loadSites();
    const want = new URLSearchParams(location.search).get("site");
    if (want && sites.some(s => s.slug === want)) openSite(want);
    else if (new URLSearchParams(location.search).has("sirin")) window.SKBiz?.open();
  }

  /* ---------- Site listesi ---------- */
  async function loadSites() {
    try { sites = (await api("/api/admin/sites")).sites; } catch (e) { toast(e.message, true); sites = []; }
    drawList();
  }
  function drawList() {
    const q = $("#search").value.trim().toLocaleLowerCase("tr");
    const seen = ls.get("sk-admin-seen", {});
    const list = $("#siteList"); list.replaceChildren();
    const shown = sites.filter(s => !q || s.slug.includes(q) || (s.to || "").toLocaleLowerCase("tr").includes(q) || (s.from || "").toLocaleLowerCase("tr").includes(q));
    for (const s of shown) {
      const fresh = Math.max(0, s.events - (seen[s.slug] || 0));
      list.append(el("li", {}, el("button", { "aria-current": cur && cur.slug === s.slug ? "true" : "false", onclick: () => openSite(s.slug) },
        el("span", { class: "nm" }, el("i", { class: "dot", style: `background:${themeColor(s.theme)}` }), s.to ? `${s.to}${s.from ? " ← " + s.from : ""}` : s.slug),
        el("span", { class: "sl", text: "/" + s.slug }),
        fresh ? el("span", { class: "ev", text: `${fresh} yeni hareket` }) : null)));
    }
    $("#listEmpty").hidden = sites.length > 0;
  }
  $("#search").addEventListener("input", drawList);

  /* ---------- Site aç / yeni ---------- */
  function confirmLeave() { return !dirty || confirm("Kaydedilmemiş değişiklikler var. Devam edilsin mi?"); }

  async function openSite(slug) {
    if (!confirmLeave()) return;
    try {
      const d = await api(`/api/admin/sites?slug=${encodeURIComponent(slug)}`);
      cur = { slug, isNew: false, ...fromConfig(d.config), events: d.events };
      history.replaceState(null, "", `/admin?site=${slug}`);
      showEditor();
    } catch (e) { toast(e.message, true); }
  }

  $("#newSite").addEventListener("click", () => {
    if (!confirmLeave()) return;
    cur = { slug: "", isNew: true, autoSlug: true, ...fromConfig(newSiteDefaults(), true), events: { total: 0, items: [] } };
    history.replaceState(null, "", "/admin");
    showEditor();
    $("#f-to")?.focus();
  });

  $("#back").addEventListener("click", () => {
    if (!confirmLeave()) return;
    dirty = false; cur = null; $("#app").classList.remove("editing"); $("#editor").hidden = true; $("#bizView").hidden = true; $("#welcome").hidden = false;
    history.replaceState(null, "", "/admin"); drawList();
  });

  // Ayar → düzenleyici durumu
  function fromConfig(c, isNew = false) {
    const draft = { theme: c.theme || "romantik", to: c.to || "", from: c.from || "", pageTitle: c.pageTitle || "",
      pin: c.pin != null ? String(c.pin) : "", pinHint: c.pinHint || "", music: c.music !== false };
    const on = {};
    const defs = newSiteDefaults();
    for (const s of SECTIONS) {
      let v = c[s.key];
      on[s.key] = isNew ? true : (s.key === "envelope" ? v !== false : v != null && v !== false);
      if (v == null || v === false) v = defs[s.key];
      if (ARRAY_KEYS.has(s.key)) v = Array.isArray(v) ? v : (v.items || v.questions || []);
      else if (STRING_KEYS.has(s.key) && typeof v === "string") v = { text: v };
      draft[s.key] = JSON.parse(JSON.stringify(v));
    }
    if (isNew) { on.countdown = false; on.scratch = false; }
    return { draft, on };
  }

  // Düzenleyici durumu → ayar
  function toConfig() {
    const d = cur.draft, c = {
      theme: d.theme, to: d.to.trim(), from: d.from.trim(),
      pageTitle: d.pageTitle.trim() || (d.to.trim() ? `${d.to.trim()} için bir sürpriz ♥` : ""),
      music: d.music
    };
    if (d.pin) { c.pin = d.pin; c.pinHint = d.pinHint; }
    for (const s of SECTIONS) {
      if (!cur.on[s.key]) { if (s.key === "envelope") c.envelope = false; continue; }
      let v = JSON.parse(JSON.stringify(d[s.key]));
      if (s.type === "strings") v = v.map(x => x.trim()).filter(Boolean);
      if (s.type === "list") v = v.filter(it => Object.values(it).some(x => String(x).trim() && x !== "🎟️"));
      if (s.type === "quiz") v = v.filter(q => q.q.trim()).map(q => {
        const opts = q.options.map(o => o.trim()); const keep = opts.map((o, i) => [o, i]).filter(([o]) => o);
        return { q: q.q.trim(), options: keep.map(([o]) => o), answer: Math.max(0, keep.findIndex(([, i]) => i === q.answer)) };
      }).filter(q => q.options.length >= 2);
      if (s.type === "fields") for (const f of s.fields) {
        if (typeof v[f.k] === "string") v[f.k] = v[f.k].trim();
        if (v[f.k] === "") delete v[f.k];
      }
      c[s.key] = v;
    }
    return c;
  }

  function validate(c) {
    if (!cur.slug) return "Site adresi boş olamaz.";
    if (!/^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/.test(cur.slug)) return "Adres sadece küçük harf, rakam ve tire içerebilir.";
    if (cur.draft.pin && !/^\d{2,8}$/.test(cur.draft.pin)) return "Şifre 2–8 haneli rakam olmalı.";
    if (cur.on.counter && !c.counter?.since) return "Tanışma sayacı açık ama tarih girilmemiş.";
    if (cur.on.countdown && !c.countdown?.date) return "Geri sayım açık ama tarih girilmemiş.";
    return "";
  }

  /* ---------- Düzenleyici ---------- */
  function showEditor() {
    dirty = false; setSaveState("");
    $("#bizView").hidden = true; $("#bizOpen").removeAttribute("aria-current");
    $("#app").classList.add("editing");
    $("#welcome").hidden = true; $("#editor").hidden = false; $("#bizView").hidden = true;
    buildForm(); updateHead(); drawMessages(); selectTab(cur.isNew ? "edit" : (hasNew() ? "msgs" : "edit"));
    drawList(); scrollTo(0, 0);
  }
  const siteUrl = () => `${location.origin}/${cur.slug}`;
  function updateHead() {
    $("#edTitle").textContent = cur.isNew ? "Yeni site" : (cur.draft.to ? `${cur.draft.to} için site` : cur.slug);
    $("#edLink").textContent = cur.slug ? siteUrl().replace(/^https?:\/\//, "") : "Adres, isim yazınca oluşur";
    const live = !cur.isNew;
    $("#openSite").href = live ? siteUrl() : "#";
    for (const id of ["#copyLink", "#openSite", "#showQr"]) $(id).toggleAttribute("hidden", !live);
    $("#deleteSite").hidden = !live;
    $("#tabMsgs").hidden = !live;
  }
  function hasNew() {
    const seen = ls.get("sk-admin-seen", {});
    return cur.events.total > (seen[cur.slug] || 0);
  }
  function markDirty() { dirty = true; setSaveState("Kaydedilmemiş değişiklikler var", true); }
  function setSaveState(t, isDirty = false) { const s = $("#saveState"); s.textContent = t; s.classList.toggle("dirty", isDirty); }
  addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  const field = (label, input, help) => el("label", { class: "field" }, el("span", { text: label }), input, help ? el("small", { text: help }) : null);
  const bindInput = (obj, key, attrs = {}, onchange) => {
    const tag = attrs.t === "textarea" ? "textarea" : "input";
    const type = attrs.t === "datetime" ? "datetime-local" : attrs.t === "url" ? "url" : attrs.t === "textarea" ? null : (attrs.type || "text");
    const val = attrs.t === "datetime" ? isoToLocal(obj[key]) : (obj[key] ?? "");
    const n = el(tag, { type, value: val, placeholder: attrs.ph || null, id: attrs.id || null, inputmode: attrs.inputmode || null, maxlength: attrs.max || null, autocomplete: "off" });
    n.addEventListener("input", () => {
      obj[key] = attrs.t === "datetime" ? localToIso(n.value) : n.value;
      markDirty(); onchange?.(n.value, n);
    });
    return n;
  };
  const isoToLocal = v => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) ? v.slice(0, 16) : "";
  const localToIso = v => v ? `${v}:00+03:00` : "";

  function buildForm() {
    const f = $("#form"); f.replaceChildren();
    const d = cur.draft;

    // Genel
    const slugInput = el("input", { id: "f-slug", value: cur.slug, placeholder: "elif-7k3m9", autocomplete: "off", disabled: !cur.isNew, spellcheck: "false" });
    slugInput.addEventListener("input", () => {
      cur.autoSlug = false; slugInput.value = slugInput.value.toLowerCase().replace(/[^a-z0-9-]/g, ""); cur.slug = slugInput.value; updateHead(); markDirty();
    });
    const toInput = bindInput(d, "to", { id: "f-to", ph: "Elif" }, v => {
      if (cur.isNew && cur.autoSlug) { cur.slug = v.trim() ? makeSlug(v) : ""; slugInput.value = cur.slug; }
      updateHead();
    });
    const themes = el("div", { class: "themes", role: "radiogroup", "aria-label": "Tema" }, THEMES.map(([k, l, c]) => {
      const r = el("input", { type: "radio", name: "theme", value: k, checked: d.theme === k });
      r.addEventListener("change", () => { d.theme = k; markDirty(); });
      return el("label", {}, r, el("i", { class: "dot", style: `background:${c}` }), l);
    }));
    const pin = bindInput(d, "pin", { ph: "Örn. 1706", inputmode: "numeric", max: 8 });
    pin.addEventListener("input", () => { pin.value = pin.value.replace(/\D/g, ""); d.pin = pin.value; });
    const music = el("input", { type: "checkbox", class: "toggle", checked: d.music });
    music.addEventListener("change", () => { d.music = music.checked; markDirty(); });

    f.append(el("details", { class: "card", open: true },
      el("summary", {}, el("span", { class: "ttl", text: "Genel bilgiler" }), el("span", { class: "hint", text: "İsimler, adres, tema, şifre" })),
      el("div", { class: "body" },
        el("div", { class: "grid2" },
          field("Sevgilinin adı", toInput, "Zarfın üstünde yazar"),
          field("Senin adın (imza)", bindInput(d, "from", { ph: "Emre" }), "Mektubun altına imza olarak gelir")),
        field("Site adresi", slugInput, cur.isNew ? "Sonradan değiştirilemez. Tahmin edilmesi zor olsun diye sonuna rastgele harfler eklenir." : "Adres sonradan değiştirilemez."),
        field("Sekme başlığı", bindInput(d, "pageTitle", { ph: "Boş bırakırsan: “Elif için bir sürpriz ♥”" })),
        el("div", { class: "field" }, el("span", { text: "Tema" }), themes),
        el("div", { class: "grid2" },
          field("Giriş şifresi", pin, "Boş bırakırsan site şifresiz açılır"),
          field("Şifre ipucu", bindInput(d, "pinHint", { ph: "İpucu: tanıştığımız gün (GGAA)" }))),
        el("label", { class: "field", style: "grid-template-columns:auto 1fr;align-items:center;gap:10px" }, music, el("span", { text: "Arka planda müzik kutusu melodisi çalsın" }))
      )));

    for (const s of SECTIONS) f.append(sectionCard(s));
  }

  function sectionCard(s) {
    const d = cur.draft;
    const tg = el("input", { type: "checkbox", class: "toggle", checked: cur.on[s.key], "aria-label": `${s.label} bölümünü göster` });
    const card = el("details", { class: "card" + (cur.on[s.key] ? "" : " off") });
    tg.addEventListener("click", e => e.stopPropagation());
    tg.addEventListener("change", () => { cur.on[s.key] = tg.checked; card.classList.toggle("off", !tg.checked); markDirty(); });
    const body = el("div", { class: "body" });
    card.append(el("summary", {}, tg, el("span", { class: "ttl", text: s.label }), el("span", { class: "hint", text: s.hint })), body);

    if (s.type === "fields") {
      const wrap = s.grid ? el("div", { class: "grid2" }) : body;
      for (const fd of s.fields) {
        const n = field(fd.l, bindInput(d[s.key], fd.k, fd));
        if (s.grid && fd.full) n.style.gridColumn = "1 / -1";
        wrap.append(n);
      }
      if (s.grid) body.append(wrap);
    }
    if (s.type === "strings") body.append(stringList(d[s.key], s.ph));
    if (s.type === "list") body.append(objList(d[s.key], s));
    if (s.type === "quiz") body.append(quizEditor(d.quiz));
    if (s.type === "gallery") body.append(galleryEditor(d.gallery));
    return card;
  }

  function itemTools(arr, i, redraw) {
    const mv = (dir) => { const j = i + dir; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; markDirty(); redraw(); };
    return el("div", { class: "item-tools" },
      el("button", { type: "button", class: "icon-btn", title: "Yukarı taşı", "aria-label": "Yukarı taşı", onclick: () => mv(-1) }, "↑"),
      el("button", { type: "button", class: "icon-btn", title: "Aşağı taşı", "aria-label": "Aşağı taşı", onclick: () => mv(1) }, "↓"),
      el("button", { type: "button", class: "icon-btn del", title: "Sil", "aria-label": "Sil", onclick: () => { arr.splice(i, 1); markDirty(); redraw(); } }, "✕"));
  }

  function stringList(arr, ph) {
    const box = el("div", { class: "items" });
    const draw = () => {
      box.replaceChildren(...arr.map((v, i) => {
        const inp = el("input", { value: v, placeholder: ph });
        inp.addEventListener("input", () => { arr[i] = inp.value; markDirty(); });
        return el("div", { class: "item" }, el("div", { class: "cols" }, inp), itemTools(arr, i, draw));
      }), el("button", { type: "button", class: "btn ghost small add", onclick: () => { arr.push(""); markDirty(); draw(); box.querySelectorAll("input")[arr.length - 1]?.focus(); } }, "+ Ekle"));
    };
    draw(); return box;
  }

  function objList(arr, s) {
    const box = el("div", { class: "items" });
    const draw = () => {
      box.replaceChildren(...arr.map((it, i) => {
        const cols = el("div", { class: "cols " + (s.cols || "") });
        for (const fd of s.fields) {
          const n = bindInput(it, fd.k, fd); n.setAttribute("aria-label", fd.l); if (!fd.ph) n.placeholder = fd.l;
          if (fd.full) n.style.gridColumn = "1 / -1";
          cols.append(n);
        }
        return el("div", { class: "item" }, cols, itemTools(arr, i, draw));
      }), el("button", { type: "button", class: "btn ghost small add", onclick: () => { arr.push({ ...s.blank }); markDirty(); draw(); } }, "+ Ekle"));
    };
    draw(); return box;
  }

  function quizEditor(arr) {
    const box = el("div", { class: "items" });
    const draw = () => {
      box.replaceChildren(...arr.map((q, i) => {
        while (q.options.length < 3) q.options.push("");
        const name = `q${i}-${Math.random().toString(36).slice(2, 6)}`;
        const opts = el("div", { class: "q-opts" }, q.options.map((o, k) => {
          const r = el("input", { type: "radio", name, checked: q.answer === k, "aria-label": `${k + 1}. şık doğru cevap` });
          r.addEventListener("change", () => { q.answer = k; markDirty(); });
          const t = el("input", { value: o, placeholder: `${k + 1}. şık` });
          t.addEventListener("input", () => { q.options[k] = t.value; markDirty(); });
          return el("div", { class: "q-opt" }, r, t);
        }));
        const more = q.options.length < 4 ? el("button", { type: "button", class: "btn ghost small add", onclick: () => { q.options.push(""); markDirty(); draw(); } }, "+ Şık ekle") : null;
        const qi = el("input", { value: q.q, placeholder: "Soru" });
        qi.addEventListener("input", () => { q.q = qi.value; markDirty(); });
        return el("div", { class: "item" }, el("div", { class: "cols" }, qi, el("small", { class: "muted", text: "Doğru cevabın yanındaki daireyi işaretle" }), opts, more), itemTools(arr, i, draw));
      }), el("button", { type: "button", class: "btn ghost small add", onclick: () => { arr.push({ q: "", options: ["", "", ""], answer: 0 }); markDirty(); draw(); } }, "+ Soru ekle"));
    };
    draw(); return box;
  }

  /* Galeri: fotoğraflar tarayıcıda küçültülüp yüklenir */
  function galleryEditor(arr) {
    const wrap = el("div", { class: "items" });
    const grid = el("div", { class: "photos" });
    const file = el("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/heic,image/heif", multiple: true, hidden: true });
    const drop = el("div", { class: "dropzone", tabindex: "0", role: "button" }, "Fotoğraf eklemek için tıkla ya da buraya sürükle");
    const status = el("p", { class: "muted small", role: "status" });
    const draw = () => {
      grid.replaceChildren(...arr.map((p, i) => {
        const note = el("input", { value: p.note || "", placeholder: "Kısa not (İlk tatilimiz)" });
        note.addEventListener("input", () => { p.note = note.value; markDirty(); });
        const tools = itemTools(arr, i, draw); tools.className = "tools";
        tools.children[0].textContent = "←"; tools.children[1].textContent = "→";
        return el("div", { class: "photo" }, el("img", { src: p.src, alt: p.note || "Fotoğraf", loading: "lazy" }), note, tools);
      }));
    };
    const pick = () => {
      if (!cur.slug) { toast("Önce sevgilinin adını yaz, site adresi oluşsun.", true); return; }
      file.click();
    };
    drop.addEventListener("click", pick);
    drop.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    drop.addEventListener("dragover", e => { e.preventDefault(); drop.classList.add("over"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("over"));
    drop.addEventListener("drop", e => { e.preventDefault(); drop.classList.remove("over"); if (!cur.slug) return pick(); handle([...e.dataTransfer.files]); });
    file.addEventListener("change", () => { handle([...file.files]); file.value = ""; });

    async function handle(files) {
      files = files.filter(f => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
      let done = 0, failed = 0;
      for (const f of files) {
        status.textContent = `Yükleniyor ${done + failed + 1}/${files.length}…`;
        try {
          const { data, type } = await shrink(f);
          const { url } = await api("/api/admin/upload", { method: "POST", data: { slug: cur.slug, data, contentType: type } });
          arr.push({ src: url, note: "" }); done++; markDirty(); draw();
        } catch (e) { failed++; toast(`${f.name}: ${e.message}`, true); }
      }
      status.textContent = files.length ? `${done} fotoğraf yüklendi${failed ? `, ${failed} yüklenemedi` : ""}. Kaydetmeyi unutma.` : "";
    }
    wrap.append(grid, drop, file, status);
    draw(); return wrap;
  }

  async function shrink(f, max = 1600) {
    let bmp;
    try { bmp = await createImageBitmap(f, { imageOrientation: "from-image" }); }
    catch { throw new Error("Bu fotoğraf açılamadı. iPhone (HEIC) fotoğraflarını JPG olarak kaydedip tekrar dene."); }
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.85));
    const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1]); fr.onerror = rej; fr.readAsDataURL(blob); });
    return { data, type: "image/jpeg" };
  }

  function makeSlug(name) {
    const map = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
    const base = name.trim().toLocaleLowerCase("tr").replace(/[çğıİöşüâîû]/g, ch => map[ch] || ch)
      .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30) || "site";
    // Rastgele ek her yeni site için bir kez üretilir, isim yazılırken değişmez
    cur.rnd ||= Array.from(crypto.getRandomValues(new Uint8Array(5)), b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
    return `${base}-${cur.rnd}`;
  }

  /* ---------- Kaydet / sil ---------- */
  $("#save").addEventListener("click", save);
  addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key === "s" && cur) { e.preventDefault(); save(); } });
  async function save() {
    const c = toConfig();
    const err = validate(c);
    if (err) { toast(err, true); return; }
    const btn = $("#save"); btn.disabled = true; setSaveState("Kaydediliyor…");
    try {
      await api("/api/admin/sites", { method: "POST", data: { slug: cur.slug, config: c, isNew: cur.isNew } });
      const wasNew = cur.isNew;
      cur.isNew = false; dirty = false; setSaveState("Kaydedildi ✓");
      $("#f-slug").disabled = true;
      history.replaceState(null, "", `/admin?site=${cur.slug}`);
      updateHead(); await loadSites();
      toast(wasNew ? "Site oluşturuldu. Linki ve QR kodu sağ üstte." : "Kaydedildi. Sitede 1 dakika içinde görünür.");
    } catch (e) { setSaveState("Kaydedilemedi", true); toast(e.message, true); }
    btn.disabled = false;
  }

  $("#deleteSite").addEventListener("click", async () => {
    if (!confirm(`/${cur.slug} sitesi, fotoğrafları ve mesajlarıyla birlikte kalıcı olarak silinecek. Emin misin?`)) return;
    try {
      await api(`/api/admin/sites?slug=${encodeURIComponent(cur.slug)}`, { method: "DELETE" });
      toast("Site silindi."); dirty = false; cur = null;
      $("#app").classList.remove("editing"); $("#editor").hidden = true; $("#welcome").hidden = false;
      history.replaceState(null, "", "/admin"); loadSites();
    } catch (e) { toast(e.message, true); }
  });

  /* ---------- Link / QR ---------- */
  $("#copyLink").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(siteUrl()); toast("Link kopyalandı."); }
    catch { prompt("Linki kopyala:", siteUrl()); }
  });
  $("#showQr").addEventListener("click", () => {
    const box = $("#qrBox"); box.replaceChildren();
    if (window.QRCode) new QRCode(box, { text: siteUrl(), width: 560, height: 560, colorDark: "#3a0d22", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
    else box.textContent = "QR kütüphanesi yüklenemedi.";
    $("#qrUrl").textContent = siteUrl();
    $("#qrDialog").showModal();
  });
  $("#qrClose").addEventListener("click", () => $("#qrDialog").close());
  $("#qrDownload").addEventListener("click", () => {
    const c = $("#qrBox canvas"); if (!c) return;
    const a = el("a", { download: `qr-${cur.slug}.png`, href: c.toDataURL("image/png") }); a.click();
  });

  /* ---------- Sekmeler ve mesajlar ---------- */
  function selectTab(which) {
    const msgs = which === "msgs";
    $("#tabEdit").setAttribute("aria-selected", String(!msgs));
    $("#tabMsgs").setAttribute("aria-selected", String(msgs));
    $("#form").hidden = msgs; $("#msgs").hidden = !msgs; $("#savebar").hidden = msgs;
    if (msgs) markSeen();
  }
  $("#tabEdit").addEventListener("click", () => selectTab("edit"));
  $("#tabMsgs").addEventListener("click", () => selectTab("msgs"));

  function markSeen() {
    const seen = ls.get("sk-admin-seen", {}); seen[cur.slug] = cur.events.total; ls.set("sk-admin-seen", seen);
    drawList();
  }

  function drawMessages() {
    const { items, total } = cur.events;
    const pill = $("#msgCount"); pill.hidden = !total; pill.textContent = total;
    const list = $("#msgList"); list.replaceChildren();
    $("#msgEmpty").hidden = items.length > 0;
    // Aynı türden art arda gelen "açtı" kayıtlarını tek satırda topla
    const rows = [];
    for (const ev of items) {
      const last = rows[rows.length - 1];
      if (last && ["open", "wrong_pin"].includes(ev.type) && last.type === ev.type) { last.count++; last.first = ev.ts; continue; }
      rows.push({ ...ev, count: 1, first: ev.ts });
    }
    for (const ev of rows) {
      const [ic, title, detail] = EVENTS[ev.type] || ["•", ev.type];
      const det = detail ? detail(ev.data || {}) : "";
      const when = new Date(ev.ts).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
      list.append(el("li", { class: "msg" + (ev.type === "reply" ? " reply" : "") },
        el("span", { class: "ic", "aria-hidden": "true", text: ic }),
        el("div", {}, el("div", { class: "t", text: title + (ev.count > 1 ? ` (${ev.count} kez)` : "") }), det ? el("div", { class: "d", text: det }) : null),
        el("time", { datetime: new Date(ev.ts).toISOString(), text: when })));
    }
  }
  $("#refreshMsgs").addEventListener("click", async () => {
    try {
      const d = await api(`/api/admin/sites?slug=${encodeURIComponent(cur.slug)}`);
      cur.events = d.events; drawMessages(); markSeen(); toast("Güncellendi.");
    } catch (e) { toast(e.message, true); }
  });
  $("#clearMsgs").addEventListener("click", async () => {
    if (!confirm("Bu sitenin tüm mesajları ve hareketleri silinecek. Emin misin?")) return;
    try {
      await api(`/api/admin/sites?slug=${encodeURIComponent(cur.slug)}&events=1`, { method: "DELETE" });
      cur.events = { total: 0, items: [] }; drawMessages(); markSeen(); toast("Mesajlar temizlendi.");
    } catch (e) { toast(e.message, true); }
  });

  /* ---------- Şirin sayfası modülü için ortak yardımcılar ---------- */
  window.SK = {
    api, toast, el, $, field: (l, i, h) => field(l, i, h),
    confirmLeave, isDirty: () => dirty, setDirty: v => { dirty = v; },
    closeSite() { cur = null; $("#editor").hidden = true; $("#welcome").hidden = true; drawList(); },
    showWelcome() { $("#welcome").hidden = false; },
    token: () => token
  };

  /* ---------- Başlat ---------- */
  if (token) start(); else showLogin();
})();
