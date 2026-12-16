// Service worker för webbnotiser. Visar notisen som servern skickar (redan dekrypterad av
// webbläsaren) och öppnar meddelandena i arrangemanget när funktionären trycker på den.
// Ingen cache här ännu: appen hämtar alltid färska filer.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("push", event => {
  let n = {};
  try { n = event.data ? event.data.json() : {}; } catch { n = { body: event.data && event.data.text() }; }
  event.waitUntil(self.registration.showNotification(n.title || "Nytt meddelande", {
    body: n.body || "",
    tag: n.tag,
    icon: "icon-192.png",
    badge: "icon-192.png",
    lang: "sv",
    requireInteraction: !!n.urgent,
    data: { url: n.url || "/ui/" },
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/ui/", self.location.origin).href;
  event.waitUntil((async () => {
    const open = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const client = open.find(c => c.url.startsWith(self.location.origin));
    if (client) {
      await client.focus();
      client.postMessage({ type: "open", url });
      return;
    }
    await self.clients.openWindow(url);
  })());
});
