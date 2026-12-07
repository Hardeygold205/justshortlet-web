"use client";
import { useEffect, useRef, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { toast } from "sonner";
import { authApi } from "@/lib/api/services";
import { useAuth } from "@/hooks/useAuth";
import type { AuthResult } from "@/types/api";

declare global {
  interface Window {
    AppleID?: {
      auth: {
        init: (c: object) => void;
        signIn: () => Promise<{ authorization: { id_token: string } }>;
      };
    };
  }
}

const AppleLogo = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden>
    <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
  </svg>
);

export function SocialButtons({ onDone }: { onDone: (r: AuthResult) => void }) {
  const { startSession } = useAuth();
  const [appleReady, setAppleReady] = useState(false);
  const [width, setWidth] = useState(400);
  const box = useRef<HTMLDivElement>(null);
  const appleId = process.env.NEXT_PUBLIC_APPLE_CLIENT_ID;
  const google = !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const finish = (r: AuthResult) => {
    startSession(r, true);
    onDone(r);
  };

  // Google only accepts a pixel width (200-400), so follow the container size.
  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) =>
      setWidth(Math.max(200, Math.min(400, Math.floor(e.contentRect.width)))),
    );
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!appleId) return;
    const s = document.createElement("script");
    s.src =
      "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";
    s.onload = () => {
      window.AppleID?.auth.init({
        clientId: appleId,
        scope: "name email",
        redirectURI: process.env.NEXT_PUBLIC_APPLE_REDIRECT_URI,
        usePopup: true,
      });
      setAppleReady(true);
    };
    document.body.appendChild(s);
  }, [appleId]);

  if (!google && !appleId) return null;
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-xs text-black/40">
        <span className="h-px flex-1 bg-black/10" />
        or continue with
        <span className="h-px flex-1 bg-black/10" />
      </div>

      <div ref={box} className="space-y-3">
        {google && (
          <div className="flex justify-center">
            <GoogleLogin
              width={String(width)}
              size="large"
              shape="rectangular"
              text="continue_with"
              logo_alignment="left"
              onError={() => toast.error("Google sign-in failed")}
              onSuccess={async (c) => {
                try {
                  finish(await authApi.social("google", c.credential!));
                } catch (e) {
                  toast.error((e as Error).message);
                }
              }}
            />
          </div>
        )}

        {appleId && (
          <div className="max-w-100 mx-auto">
            <button
              type="button"
              disabled={!appleReady}
              onClick={async () => {
                try {
                  const r = await window.AppleID!.auth.signIn();
                  finish(
                    await authApi.social("apple", r.authorization.id_token),
                  );
                } catch (e) {
                  if (e instanceof Error) toast.error(e.message);
                }
              }}
              className="relative flex h-10 w-full items-center justify-center rounded bg-black text-sm font-medium text-white transition hover:bg-black/85 disabled:opacity-60">
              <AppleLogo className="absolute left-3 size-5" />
              Continue with Apple
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
