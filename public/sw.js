// Service worker mínimo: habilita a instalação do app (PWA). Sem cache de dados de propósito.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
