// Ana ekrana eklenince kişinin kendi linkiyle açılan uygulama tanımı (PWA manifest).
import { roleFromCode, DEFAULT_CFG } from "./_biz.js";
import { cmd, redisReady } from "./_redis.js";

export default async function handler(req, res) {
  const k = String((req.query || {}).k || "");
  const role = roleFromCode(k);
  let names = { his: DEFAULT_CFG.hisName, her: DEFAULT_CFG.herName };
  if (role && redisReady()) {
    try { const c = JSON.parse((await cmd("GET", "biz:cfg")) || "{}"); names = { his: c.hisName || names.his, her: c.herName || names.her }; } catch {}
  }
  const manifest = {
    id: role ? `/s/${k}` : "/",
    name: `${names.his} & ${names.her}`,
    short_name: "Biz",
    description: "Sadece ikimize özel",
    start_url: role ? `/s/${k}` : "/",
    scope: "/s/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#12040b",
    theme_color: "#1a0610",
    lang: "tr",
    icons: [
      { src: "/couple/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/couple/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/couple/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ]
  };
  res.statusCode = 200;
  res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  res.end(JSON.stringify(manifest));
}
