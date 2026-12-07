"use client";
import { useEffect, useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster } from "sonner";
import { AuthStoreProvider, useAuthStore } from "@/stores/auth.store";
import { usersApi } from "@/lib/api/services";
import { LOGOUT_EVENT, tokens } from "@/lib/auth/session";
import { ApiError } from "@/lib/api/client";

/** Loads /users/me once and keeps the store in sync; resolves "loading" -> authenticated | guest. */
function SessionBootstrap() {
  const setUser = useAuthStore((s) => s.setUser);
  const setGuest = useAuthStore((s) => s.setGuest);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    if (tokens.access() || tokens.refresh()) setHasToken(true);
    else {
      tokens.clear();
      setGuest();
    }
    const onLogout = () => {
      setHasToken(false);
      setGuest();
    };
    window.addEventListener(LOGOUT_EVENT, onLogout);
    return () => window.removeEventListener(LOGOUT_EVENT, onLogout);
  }, [setGuest]);

  const me = useQuery({
    queryKey: ["me"],
    queryFn: usersApi.me,
    enabled: hasToken,
    staleTime: 5 * 60_000,
    retry: false,
  });
  useEffect(() => {
    if (me.data) setUser(me.data);
  }, [me.data, setUser]);
  useEffect(() => {
    if (me.error) {
      if (!(me.error instanceof ApiError) || me.error.status === 401)
        tokens.clear();
      setGuest();
    }
  }, [me.error, setGuest]);
  return null;
}

export default function Providers({
  initialAuthed,
  children,
}: {
  initialAuthed: boolean;
  children: React.ReactNode;
}) {
  const [qc] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { refetchOnWindowFocus: false, staleTime: 60_000, retry: 1 },
        },
      }),
  );
  const inner = (
    <QueryClientProvider client={qc}>
      <AuthStoreProvider initialAuthed={initialAuthed}>
        <SessionBootstrap />
        {children}
        <Toaster richColors position="top-center" />
      </AuthStoreProvider>
    </QueryClientProvider>
  );
  const gid = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  return gid ? (
    <GoogleOAuthProvider clientId={gid}>{inner}</GoogleOAuthProvider>
  ) : (
    inner
  );
}
