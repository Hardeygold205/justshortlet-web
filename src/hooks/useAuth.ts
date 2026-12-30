"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api/services";
import { tokens } from "@/lib/auth/session";
import { useAuthStore } from "@/stores/auth.store";
import type { AuthResult, User } from "@/types/api";
import { disableWebPush } from "@/lib/push";

export function useAuth() {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const setGuest = useAuthStore((s) => s.setGuest);
  const qc = useQueryClient();
  const router = useRouter();

  const startSession = (
    r: Pick<AuthResult, "accessToken" | "refreshToken"> & {
      user?: Partial<User>;
    },
    remember = true,
  ) => {
    tokens.set(r.accessToken, r.refreshToken, remember);
    qc.invalidateQueries({ queryKey: ["me"] });
    if (r.user) setUser({ ...(r.user as User) });
  };

  const logout = async () => {
    await disableWebPush().catch(() => {});
    try {
      if (tokens.access()) await authApi.logout();
    } catch {}
    tokens.clear();
    qc.clear();
    setGuest();
    router.push("/");
  };

  return {
    status,
    user,
    isAuthed: status === "authenticated",
    isLoading: status === "loading",
    isHost: user?.role === "HOST",
    startSession,
    logout,
  };
}
