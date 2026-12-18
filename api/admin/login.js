import { send, fail, body, checkPassword, makeToken, sleep } from "../_lib.js";

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return fail(res, 405, "İzin verilmeyen yöntem"); }
  if (!process.env.ADMIN_PASSWORD) return fail(res, 500, "ADMIN_PASSWORD ayarlanmamış.");
  if (!checkPassword(body(req).password)) { await sleep(900); return fail(res, 401, "Şifre yanlış"); }
  return send(res, 200, { token: makeToken() });
}
