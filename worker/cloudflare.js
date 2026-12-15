// Ingång för Cloudflare: appens filer är inbyggda i workern (assets.generated.js, skapas av
// `npm run build:cloudflare`), så inget behöver hämtas från GitHub. Sätt ASSETS_BASE om du hellre
// vill servera filerna från en fast commit.
import { handle } from "./worker.js";

export function embeddedFetch(assets) {
  return async url => {
    const path = String(url).replace(/^local:/, "");
    return path in assets ? new Response(assets[path], { status: 200 }) : new Response("", { status: 404 });
  };
}

let assetsPromise = null;
const loadAssets = () => (assetsPromise ||= import("./assets.generated.js").then(m => m.default));

export default {
  async fetch(request, env) {
    if (env.ASSETS_BASE) return handle(request, env);
    return handle(request, { ...env, ASSETS_BASE: "local:" }, { fetch: embeddedFetch(await loadAssets()) });
  },
};
