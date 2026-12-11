import { LOGOUT_EVENT, tokens } from "@/lib/auth/session";

export const API_URL = process.env.NEXT_PUBLIC_API_URL;
export const CARTO_API_KEY = process.env.NEXT_PUBLIC_CARTO_API_KEY;
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: unknown,
  ) {
    super(message);
  }
}

type Opts = {
  method?: string;
  body?: unknown;
  query?: Record<string, unknown>;
  auth?: boolean;
  form?: FormData;
};

const qs = (q?: Record<string, unknown>) => {
  const p = new URLSearchParams();
  Object.entries(q ?? {}).forEach(
    ([k, v]) =>
      v !== undefined && v !== null && v !== "" && p.set(k, String(v)),
  );
  const s = p.toString();
  return s ? `?${s}` : "";
};

let refreshing: Promise<boolean> | null = null;
// One shared refresh for parallel 401s (the backend rotates refresh tokens).
const refresh = () =>
  (refreshing ??= (async () => {
    const rt = tokens.refresh();
    if (!rt) return false;
    try {
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: rt }),
      });
      if (!res.ok) throw new Error();
      const { data } = await res.json();
      tokens.set(data.accessToken, data.refreshToken);
      return true;
    } catch {
      tokens.clear();
      window.dispatchEvent(new Event(LOGOUT_EVENT));
      return false;
    } finally {
      setTimeout(() => (refreshing = null), 0);
    }
  })());

async function request<T>(
  path: string,
  o: Opts = {},
  retried = false,
): Promise<T> {
  const { method = "GET", body, query, auth = true, form } = o;
  const headers: Record<string, string> = {};
  if (!form && body !== undefined) headers["Content-Type"] = "application/json";
  const at = tokens.access();
  if (auth && at) headers.Authorization = `Bearer ${at}`;

  const res = await fetch(`${API_URL}${path}${qs(query)}`, {
    method,
    headers,
    body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  if (
    res.status === 401 &&
    auth &&
    !retried &&
    tokens.refresh() &&
    (await refresh())
  )
    return request<T>(path, o, true);

  const json = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new ApiError(
      json?.message ?? "Something went wrong. Please try again.",
      res.status,
      json?.errors ?? json?.details,
    );
  return json.data as T;
}

export const api = {
  get: <T>(p: string, query?: Record<string, unknown>, auth = true) =>
    request<T>(p, { query, auth }),
  post: <T>(p: string, body?: unknown, auth = true) =>
    request<T>(p, { method: "POST", body: body ?? {}, auth }),
  patch: <T>(p: string, body?: unknown) =>
    request<T>(p, { method: "PATCH", body: body ?? {} }),
  delete: <T>(p: string, body?: unknown) =>
    request<T>(p, { method: "DELETE", body }),
  upload: <T>(p: string, form: FormData, method = "POST") =>
    request<T>(p, { method, form }),
};
