// Shows the notices the owner's PC sends while this page sleeps, and opens the
// chat on a tap. It keeps nothing and never asks for anything.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let n = {};
  try {
    n = e.data.json();
  } catch {
    // (A phone must show something for every push.)
  }
  const title = typeof n.title === "string" && n.title ? n.title : "Echo";
  const conversation = typeof n.conversation === "string" ? n.conversation : null;
  e.waitUntil(
    self.registration.showNotification(title, {
      body: typeof n.body === "string" ? n.body : "",
      icon: "./icon-180.png",
      // The latest of each chat replaces the one before.
      tag: conversation ?? "echo",
      renotify: true,
      data: { conversation },
    }),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const { conversation } = e.notification.data ?? {};
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((pages) => {
      const page = pages[0];
      if (!page) return self.clients.openWindow(conversation ? `./#chat=${encodeURIComponent(conversation)}` : "./");
      page.postMessage({ open: conversation });
      return page.focus();
    }),
  );
});
