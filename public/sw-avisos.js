self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { titulo: "Biblioteca", texto: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.titulo || "Biblioteca digital", {
    body: d.texto || "", icon: "/autora-lorena-oviedo.jpg", badge: "/autora-lorena-oviedo.jpg",
    tag: d.url || "aviso", renotify: true, data: { url: d.url || "/admin/pedidos" },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/admin/pedidos";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ws) => {
    for (const w of ws) if ("focus" in w) { w.navigate(url); return w.focus(); }
    return self.clients.openWindow(url);
  }));
});
