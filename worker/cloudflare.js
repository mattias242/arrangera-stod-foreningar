// Ingång för Cloudflare: appens filer är inbyggda i workern (assets.generated.js, skapas av
// `npm run build:cloudflare`), så inget behöver hämtas från GitHub. Sätt ASSETS_BASE om du hellre
// vill servera filerna från en fast commit.
import { handle } from "./worker.js";

export function embeddedFetch(assets) {
  return async url => {
    const path = String(url).replace(/^local:/, "");
    if (!(path in assets)) return new Response("", { status: 404 });
    const a = assets[path];
    return new Response(typeof a === "string" ? a : Uint8Array.from(atob(a.b64), c => c.charCodeAt(0)), { status: 200 });
  };
}

let assetsPromise = null;
const loadAssets = () => (assetsPromise ||= import("./assets.generated.js").then(m => m.default));

export default {
  async fetch(request, env, ctx) {
    // Notiser skickas efter svaret; waitUntil håller workern vid liv tills de är iväg.
    const waitUntil = ctx ? p => ctx.waitUntil(p) : undefined;
    if (env.ASSETS_BASE) return handle(request, env, { waitUntil });
    return handle(request, { ...env, ASSETS_BASE: "local:" }, { fetch: embeddedFetch(await loadAssets()), waitUntil });
  },
};
