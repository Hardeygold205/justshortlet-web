import { notificationsApi } from "@/lib/api/services";

export const pushSupported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export function urlBase64ToUint8Array(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

const getSubscription = async () => (await navigator.serviceWorker.getRegistration("/sw.js"))?.pushManager.getSubscription() ?? null;

/** Subscribe this browser and tell the server where to send pushes. */
export async function enableWebPush() {
  if (!pushSupported()) throw new Error("This browser doesn’t support push notifications.");
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission;
  const { vapidPublicKey } = await notificationsApi.pushConfig();
  if (!vapidPublicKey) throw new Error("Push notifications aren’t configured on the server yet.");
  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(vapidPublicKey) }));
  const keys = sub.toJSON().keys;
  if (!keys?.p256dh || !keys.auth) throw new Error("The browser returned an invalid subscription.");
  await notificationsApi.registerDevice({ kind: "WEB", token: sub.endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth }, platform: "web" });
  return "granted" as const;
}

/** Stop pushes to this browser (turning them off, or on logout while still authenticated). */
export async function disableWebPush() {
  if (!pushSupported()) return;
  const sub = await getSubscription();
  if (!sub) return;
  await notificationsApi.removeDevice(sub.endpoint).catch(() => {});
  await sub.unsubscribe().catch(() => {});
}

export const isWebPushOn = async () => pushSupported() && !!(await getSubscription());
