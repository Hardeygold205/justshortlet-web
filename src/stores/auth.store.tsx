"use client";

import { createContext, useContext, useRef } from "react";
import { createStore, useStore } from "zustand";
import type { User } from "@/types/api";

export type AuthStatus = "loading" | "authenticated" | "guest";
type State = {
  status: AuthStatus;
  user: User | null;
  setUser: (u: User) => void;
  patchUser: (u: Partial<User>) => void;
  setGuest: () => void;
};

const make = (initialAuthed: boolean) =>
  createStore<State>((set) => ({
    status: initialAuthed ? "loading" : "guest", // "loading" renders a skeleton, never the sign-up buttons
    user: null,
    setUser: (user) => set({ user, status: "authenticated" }),
    patchUser: (u) => set((s) => (s.user ? { user: { ...s.user, ...u } } : s)),
    setGuest: () => set({ user: null, status: "guest" }),
  }));

const Ctx = createContext<ReturnType<typeof make> | null>(null);

export function AuthStoreProvider({
  initialAuthed,
  children,
}: {
  initialAuthed: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<ReturnType<typeof make>>(null);
  if (!ref.current) ref.current = make(initialAuthed);
  return <Ctx.Provider value={ref.current}>{children}</Ctx.Provider>;
}

export function useAuthStore<T>(selector: (s: State) => T): T {
  const s = useContext(Ctx);
  if (!s) throw new Error("AuthStoreProvider missing");
  return useStore(s, selector);
}
