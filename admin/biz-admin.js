/* Admin: Şirin'in sayfası (çıkma teklifi + ortak sayfa) ayarları */
(() => {
  "use strict";
  const { api, toast, el, $ } = window.SK;
  const view = $("#bizView");
  let data = null, cfg = null, dirty = false;

  const FIELDS = [
    ["Kişiler", [["herName", "Onun adı", "Şirin"], ["hisName", "Senin adın", "Emre"]]],
    ["Açılış", [["greet", "Büyük selam yazısı", "Selam Şirin 👋"], ["sub", "Altındaki yazı", "Emre'nin sana bir mesajı var"], ["nextBtn", "Buton", "Geç"]]],
    ["Aradaki mesajlar", [["noteBtn", "Mesaj sayfalarındaki buton", "Devam"], ["readyText", "Son sayfa yazısı", "Mesajı görmeye hazır mısın?"], ["readyBtn", "Son sayfa butonu", "Hazırım"]]],
    ["Teklif", [["question", "Soru", "Benimle çıkar mısın?"], ["yes", "Evet butonu", "Evet"], ["no", "Hayır butonu", "Hayır"]]],
    ["“Evet”ten sonra", [["yayTitle", "Başlık", "Yaşasın! 💖"], ["yayText", "Yazı", "Beni dünyanın en mutlu insanı yaptın.", "textarea"], ["okBtn", "Ana sayfaya geçiş butonu", "Tamam"]]]
  ];

  async function open() {
    if (!window.SK.confirmLeave()) return;
    window.SK.setDirty(false); window.SK.closeSite();
    $("#bizOpen").setAttribute("aria-current", "true");
    $("#app").classList.add("editing");
    view.hidden = false;
    history.replaceState(null, "", "/admin?sirin");
    view.replaceChildren(el("p", { class: "muted", text: "Yükleniyor…" }));
    try { data = await api("/api/admin/biz"); cfg = JSON.parse(JSON.stringify(data.cfg)); draw(); }
    catch (e) { view.replaceChildren(el("p", { class: "err", text: e.message })); }
  }
  window.SKBiz = { open };

  $("#bizOpen").addEventListener("click", open);
  // Başka bir siteye geçerken görünümü kapat
  $("#siteList").addEventListener("click", () => { $("#bizOpen").removeAttribute("aria-current"); }, true);
  $("#newSite").addEventListener("click", () => { $("#bizOpen").removeAttribute("aria-current"); view.hidden = true; }, true);

  const abs = p => location.origin + p;
  const fmt = ts => new Date(ts).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  const mark = () => { dirty = true; window.SK.setDirty(true); };

  function linkRow(title, path, qr) {
    const url = abs(path);
    return el("div", { class: "linkrow" },
      el("b", { text: title }),
      el("div", { class: "acts" },
        el("button", { class: "btn ghost small", onclick: async () => { try { await navigator.clipboard.writeText(url); toast("Link kopyalandı."); } catch { prompt("Linki kopyala:", url); } } }, "Kopyala"),
        el("a", { class: "btn ghost small", href: url, target: "_blank", rel: "noopener" }, "Aç"),
        qr ? el("button", { class: "btn ghost small", onclick: () => showQr(url) }, "QR kod") : null),
      el("code", { text: url }));
  }

  function showQr(url) {
    const box = $("#qrBox"); box.replaceChildren();
    if (window.QRCode) new QRCode(box, { text: url, width: 560, height: 560, colorDark: "#3a0d22", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
    else box.textContent = "QR kütüphanesi yüklenemedi.";
    $("#qrUrl").textContent = url;
    $("#qrDialog").showModal();
  }

  function draw() {
    const parts = [el("div", { class: "ed-head" },
      el("button", { class: "btn ghost small only-mobile", onclick: back }, "← Geri"),
      el("div", {}, el("h2", { text: `${cfg.herName || "Şirin"}'in sayfası` }), el("p", { class: "muted small", text: "Çıkma teklifi, sonra ikinizin ortak sayfası: mesajlar, kalpler, durum, şarj, konum." })))];

    if (!data.dbOk) {
      parts.push(el("div", { class: "notice" },
        el("b", { text: "Veritabanı henüz bağlı değil." }),
        " Mesajlaşma ve canlı durum için gerekli:",
        el("ol", {},
          el("li", { text: "Vercel → sirinkalpemre projesi → Storage sekmesi" }),
          el("li", { text: "Create Database → Upstash → Upstash for Redis (Free, Frankfurt)" }),
          el("li", { text: "Connect to project → sirinkalpemre → Connect" }),
          el("li", { text: "Sonra Deployments → son deploy → Redeploy" }))));
    }

    // Durum
    const a = data.answer;
    parts.push(el("div", { class: "state-line", text:
      a ? `💍 ${cfg.herName} “Evet” dedi · ${fmt(a.at)}${a.noTries ? ` · “Hayır”a ${a.noTries} kez basmaya çalıştı` : ""}` :
      data.opened ? `👀 ${cfg.herName} sayfayı açtı (${fmt(data.opened)}) ama henüz cevap vermedi` :
      `${cfg.herName} henüz sayfayı açmadı` }));

    // Linkler
    parts.push(el("details", { class: "card", open: true },
      el("summary", {}, el("span", { class: "ttl", text: "Linkler" }), el("span", { class: "hint", text: "Her link kişiye özel, başkasıyla paylaşma" })),
      el("div", { class: "body links" },
        linkRow(`${cfg.herName}'in linki (ona gönder)`, data.links.her, true),
        linkRow("Senin linkin", data.links.him, false))));

    // Metinler
    for (const [title, fields] of FIELDS) {
      const body = el("div", { class: "body" });
      for (const [k, l, ph, t] of fields) {
        const inp = el(t === "textarea" ? "textarea" : "input", { placeholder: ph });
        inp.value = cfg[k] ?? ""; inp.addEventListener("input", () => { cfg[k] = inp.value; mark(); });
        body.append(window.SK.field(l, inp));
      }
      if (title === "Aradaki mesajlar") {
        const ta = el("textarea", { placeholder: "Her satır ayrı bir sayfa olur" });
        ta.value = (cfg.notes || []).join("\n");
        ta.style.minHeight = "130px";
        ta.addEventListener("input", () => { cfg.notes = ta.value.split("\n").map(s => s.trim()).filter(Boolean); mark(); });
        body.prepend(window.SK.field("Mesajlar", ta, "Her satır ayrı bir sayfada, kelime kelime belirerek gösterilir. Selamdan sonra bu sayfalar, ardından “hazır mısın?” sayfası, sonra teklif gelir."));
      }
      if (title === "Teklif") {
        const ta = el("textarea", { placeholder: "Her satıra bir yazı" });
        ta.value = (cfg.teases || []).join("\n");
        ta.style.minHeight = "120px";
        ta.addEventListener("input", () => { cfg.teases = ta.value.split("\n").map(s => s.trim()).filter(Boolean); mark(); });
        body.append(window.SK.field("“Hayır”a basınca sırayla çıkan yazılar", ta, "Her satır bir yazı. “Hayır” butonu her basışta kaçar, “Evet” büyür."));
      }
      parts.push(el("details", { class: "card", open: title === "Açılış" || title === "Aradaki mesajlar" || title === "Teklif" }, el("summary", {}, el("span", { class: "ttl", text: title })), body));
    }

    // Şarkı
    const audio = el("audio", { controls: true, preload: "none", src: cfg.songUrl || null, hidden: !cfg.songUrl });
    const status = el("p", { class: "muted small", role: "status" });
    const file = el("input", { type: "file", accept: "audio/*,.mp3,.m4a", hidden: true });
    const nameIn = el("input", { placeholder: "Bizim şarkımız" }); nameIn.value = cfg.songName || "";
    nameIn.addEventListener("input", () => { cfg.songName = nameIn.value; mark(); });
    file.addEventListener("change", async () => {
      const f = file.files[0]; file.value = ""; if (!f) return;
      if (f.size > 4.3 * 1024 * 1024) { status.textContent = "Dosya 4 MB'tan büyük. Şarkının bir bölümünü kesip ya da daha düşük kalitede (128 kbps) kaydedip tekrar dene."; return; }
      const ct = f.type || (/\.m4a$/i.test(f.name) ? "audio/mp4" : "audio/mpeg");
      status.textContent = "Yükleniyor…";
      try {
        const r = await fetch(`/api/admin/biz?action=audio&ct=${encodeURIComponent(ct)}`, { method: "POST", headers: { "Content-Type": "application/octet-stream", Authorization: `Bearer ${window.SK.token()}` }, body: f });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "Yüklenemedi");
        cfg.songUrl = j.url; if (!cfg.songName) { cfg.songName = f.name.replace(/\.[^.]+$/, ""); nameIn.value = cfg.songName; }
        audio.src = j.url; audio.hidden = false; mark();
        status.textContent = "Yüklendi. Kaydetmeyi unutma.";
      } catch (e) { status.textContent = e.message; }
    });
    parts.push(el("details", { class: "card", open: true },
      el("summary", {}, el("span", { class: "ttl", text: "“Evet” deyince çalan şarkı" }), el("span", { class: "hint", text: "mp3, en fazla 4 MB" })),
      el("div", { class: "body" },
        el("div", { class: "audio-row" },
          el("button", { class: "btn ghost small", onclick: () => file.click() }, cfg.songUrl ? "Şarkıyı değiştir" : "mp3 yükle"),
          cfg.songUrl ? el("button", { class: "btn ghost small danger", onclick: () => { cfg.songUrl = ""; audio.hidden = true; audio.removeAttribute("src"); mark(); status.textContent = "Şarkı kaldırılacak. Kaydet."; } }, "Kaldır") : null),
        audio, window.SK.field("Şarkının adı (isteğe bağlı)", nameIn), file, status)));

    // İşlemler
    parts.push(el("details", { class: "card" },
      el("summary", {}, el("span", { class: "ttl", text: "Sıfırlama" })),
      el("div", { class: "body" },
        el("p", { class: "muted small", text: "Teklifi sıfırlarsan, linki açınca selam ve “Benimle çıkar mısın?” ekranı baştan gelir. Denemek için kullanabilirsin." }),
        el("div", { class: "audio-row" },
          el("button", { class: "btn ghost small", onclick: () => act("reset", "Teklif sıfırlansın mı? Cevap silinir, akış baştan oynar.") }, "Teklifi sıfırla"),
          el("button", { class: "btn ghost small danger", onclick: () => act("clear", "Tüm mesajlar ve kalpler kalıcı olarak silinsin mi?") }, "Mesajları sil")))));

    parts.push(el("div", { class: "biz-save" }, el("button", { class: "btn primary", onclick: save, disabled: !data.dbOk }, "Kaydet")));
    view.replaceChildren(...parts);
  }

  async function act(action, question) {
    if (!confirm(question)) return;
    try { await api(`/api/admin/biz?action=${action}`, { method: "POST" }); toast("Tamam."); data = await api("/api/admin/biz"); if (!dirty) cfg = JSON.parse(JSON.stringify(data.cfg)); draw(); }
    catch (e) { toast(e.message, true); }
  }

  async function save() {
    try {
      const r = await api("/api/admin/biz", { method: "POST", data: { cfg } });
      cfg = r.cfg; dirty = false; window.SK.setDirty(false);
      data = await api("/api/admin/biz"); draw(); toast("Kaydedildi.");
    } catch (e) { toast(e.message, true); }
  }

  function back() {
    if (!window.SK.confirmLeave()) return;
    window.SK.setDirty(false); dirty = false;
    view.hidden = true; $("#bizOpen").removeAttribute("aria-current"); $("#app").classList.remove("editing"); window.SK.showWelcome();
    history.replaceState(null, "", "/admin");
  }
})();
