const K = {
  access: "jsl_access",
  refresh: "jsl_refresh",
  remember: "jsl_remember",
};

export const SESSION_COOKIE = "jsl_session";
export const LOGOUT_EVENT = "jsl:logout";

const isBrowser = () => typeof window !== "undefined";

const store = (): Storage | null =>
  !isBrowser()
    ? null
    : localStorage.getItem(K.remember) === "1"
      ? localStorage
      : sessionStorage;

export const tokens = {
  access: () => store()?.getItem(K.access) ?? null,
  refresh: () => store()?.getItem(K.refresh) ?? null,
  set(access: string, refresh: string, remember?: boolean) {
    if (!isBrowser()) return;
    if (remember !== undefined) {
      localStorage.setItem(K.remember, remember ? "1" : "0");
      const other = remember ? sessionStorage : localStorage;
      other.removeItem(K.access);
      other.removeItem(K.refresh);
    }
    const s = store()!;
    s.setItem(K.access, access);
    s.setItem(K.refresh, refresh);
    const maxAge =
      localStorage.getItem(K.remember) === "1"
        ? `; max-age=${60 * 60 * 24 * 30}`
        : "";
    document.cookie = `${SESSION_COOKIE}=1; path=/; samesite=lax${maxAge}`;
  },
  clear() {
    if (!isBrowser()) return;
    [localStorage, sessionStorage].forEach((s) => {
      s.removeItem(K.access);
      s.removeItem(K.refresh);
    });
    document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0`;
  },
};
