// Upstash Redis REST istemcisi (SDK gerektirmez).
// Vercel Marketplace'ten bağlanınca KV_REST_API_URL / KV_REST_API_TOKEN (veya UPSTASH_REDIS_REST_*) gelir.
function creds() {
  const env = process.env;
  let url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  let token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    // Önekli değişken adları (ör. STORAGE_KV_REST_API_URL)
    for (const k of Object.keys(env)) {
      if (!url && /(KV_REST_API_URL|REDIS_REST_URL)$/.test(k)) url = env[k];
      if (!token && /(KV_REST_API_TOKEN|REDIS_REST_TOKEN)$/.test(k) && !/READ_ONLY/.test(k)) token = env[k];
    }
  }
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

export const redisReady = () => !!creds();

export class NoDatabase extends Error {}

// pipeline([["GET","a"],["SET","b","1"]]) → [sonuç, sonuç]
export async function pipeline(cmds) {
  const c = creds();
  if (!c) throw new NoDatabase("Veritabanı bağlı değil");
  const r = await fetch(`${c.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds.map(a => a.map(String)))
  });
  if (!r.ok) throw new Error(`Redis ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const out = await r.json();
  return out.map(x => { if (x.error) throw new Error("Redis: " + x.error); return x.result; });
}

export async function cmd(...args) { return (await pipeline([args]))[0]; }

// HGETALL dizisini nesneye çevirir
export const hash = arr => {
  const o = {};
  if (Array.isArray(arr)) for (let i = 0; i < arr.length; i += 2) o[arr[i]] = arr[i + 1];
  else if (arr && typeof arr === "object") Object.assign(o, arr);
  return o;
};
