// npm run vapid: skapar ett VAPID-nyckelpar för webbnotiser. Ge värdena till servern som
// miljövariabler (Cloudflare: hemligheter). Se docs/NOTISER.md.
import { generateVapidKeys } from "../worker/webpush.js";

const { publicKey, privateKey } = await generateVapidKeys();
console.log(`VAPID_PUBLIC_KEY=${publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${privateKey}`);
console.log("VAPID_SUBJECT=mailto:<kontakt för den som driver servern>");
