/**
 * Worker de Cloudflare para delplataseeds.com.
 *
 * Ruta: delplataseeds.com/calculadora*  →  este Worker.
 * Todo lo demás del dominio sigue yendo a WordPress (Hostinger) sin pasar por acá.
 *
 * Reenvía cada pedido a la app de Vercel (por su dominio propio, que es público)
 * conservando la ruta: delplataseeds.com/calculadora/x → ORIGIN/calculadora/x.
 *
 * Variables del Worker:
 *   PROXY_SECRET  (secreto) el mismo valor que DELPLATA_PROXY_SECRET en Vercel.
 */
const ORIGIN = "https://calculadora.delplataseeds.com";
const BASE_PATH = "/calculadora";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== BASE_PATH && !url.pathname.startsWith(`${BASE_PATH}/`)) {
      return fetch(request); // fuera de /calculadora: no tocar (WordPress)
    }

    const target = new URL(url.pathname + url.search, ORIGIN);
    const headers = new Headers(request.headers);
    headers.set("x-delplata-proxy", env.PROXY_SECRET || "1");
    headers.set("x-delplata-client-ip", request.headers.get("cf-connecting-ip") || "");
    headers.delete("cookie"); // las cookies de WordPress no le sirven a la app

    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
      redirect: "manual",
    });

    // Una redirección absoluta hacia el origen se reescribe al dominio público.
    const location = upstream.headers.get("location");
    if (!location || !location.startsWith(ORIGIN)) return upstream;

    const response = new Response(upstream.body, upstream);
    response.headers.set("location", location.replace(ORIGIN, url.origin));
    return response;
  },
};
