const PATHS = {
  bookings: "/bookings",
  "host-bookings": "/host/bookings",
  listings: "/host/listings",
  profile: "/profile",
};

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {}
  const { title = "JustShortlet", body = "", data = {} } = payload;

  event.waitUntil(
    (async () => {
      const windows = await clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      if (windows.some((c) => c.visibilityState === "visible")) return;
      await self.registration.showNotification(title, {
        body,
        data,
        icon: "/logo-blue.png",
        badge: "/logo-blue.png",
        tag: data.notificationId,
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const path = PATHS[event.notification.data?.target] || "/notifications";
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((list) => {
        for (const c of list)
          if ("focus" in c) {
            c.navigate?.(path);
            return c.focus();
          }
        return clients.openWindow(path);
      }),
  );
});
