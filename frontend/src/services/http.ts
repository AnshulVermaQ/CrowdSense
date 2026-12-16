// HTTP client shared by all services. Leave VITE_API_BASE_URL unset to use mock mode.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "");
const SESSION_KEY = "cms.session";

export const apiEnabled = Boolean(API_BASE_URL);

function token() {
  if (typeof window === "undefined") return null;
  try {
    return (
      (JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null") as { token?: string } | null)
        ?.token ?? null
    );
  } catch {
    return null;
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!API_BASE_URL) throw new Error("API is not configured. Set VITE_API_BASE_URL.");
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
      ...init.headers,
    },
  });
  const body = (await response.json().catch(() => null)) as T | { message?: string } | null;
  if (!response.ok)
    throw new Error((body as { message?: string } | null)?.message ?? "Request failed.");
  return body as T;
}

// Small helper retained for frontend-only previews.
export function simulate<T>(data: T, ms = 450): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}
