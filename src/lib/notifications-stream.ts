import { API_URL } from "@/lib/api/client";
import { notificationsApi } from "@/lib/api/services";
import { tokens } from "@/lib/auth/session";

type Handler = (event: string, data: unknown) => void;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Live notifications over Server-Sent Events. EventSource can't send an Authorization header,
 * so this reads the stream with fetch(). Reconnects with backoff; returns a function that stops it.
 */
export function connectNotificationStream(onEvent: Handler) {
  const ctrl = new AbortController();
  let stopped = false;

  (async () => {
    let delay = 2000;
    while (!stopped) {
      try {
        await notificationsApi.unreadCount(); // refreshes an expired token before we connect
        const res = await fetch(`${API_URL}/notifications/stream`, { headers: { Authorization: `Bearer ${tokens.access()}`, Accept: "text/event-stream" }, signal: ctrl.signal });
        if (!res.ok || !res.body) throw new Error(`stream ${res.status}`);
        delay = 2000;
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          let i: number;
          while ((i = buf.indexOf("\n\n")) >= 0) {
            const frame = buf.slice(0, i); buf = buf.slice(i + 2);
            const event = /^event: (.+)$/m.exec(frame)?.[1];
            const data = /^data: (.+)$/m.exec(frame)?.[1];
            if (event && data) { try { onEvent(event, JSON.parse(data)); } catch {} }
          }
        }
      } catch {
        if (stopped) return;
      }
      if (stopped) return;
      await sleep(delay);
      delay = Math.min(delay * 2, 30_000);
    }
  })();

  return () => { stopped = true; ctrl.abort(); };
}
