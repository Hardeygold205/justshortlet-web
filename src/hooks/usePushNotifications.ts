"use client";
import { useCallback, useEffect, useState } from "react";
import { disableWebPush, enableWebPush, isWebPushOn, pushSupported } from "@/lib/push";

export type PushState = "loading" | "unsupported" | "denied" | "on" | "off";

export function usePushNotifications() {
  const [state, setState] = useState<PushState>("loading");
  const refresh = useCallback(async () => {
    if (!pushSupported()) return setState("unsupported");
    if (Notification.permission === "denied") return setState("denied");
    setState((await isWebPushOn()) ? "on" : "off");
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const enable = async () => { await enableWebPush(); await refresh(); };
  const disable = async () => { await disableWebPush(); await refresh(); };
  return { state, enable, disable };
}
