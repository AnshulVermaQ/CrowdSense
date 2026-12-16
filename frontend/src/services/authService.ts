import type { Session } from "@/types";
import { api, apiEnabled, simulate } from "./http";

const KEY = "cms.session";
export const DEMO_ACCOUNT = { email: "test@test.com", password: "1234567890" };
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Mock login. TODO(api): POST /api/auth/login and store the returned JWT. */
export async function login(email: string, password: string): Promise<Session> {
  if (!EMAIL_RE.test(email) || password.length < 6) {
    await simulate(null, 400);
    throw new Error("Invalid email or password.");
  }
  if (apiEnabled) {
    const response = await api<Partial<Session> & { token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    const base = email.split("@")[0] ?? "User";
    const session: Session = {
      email: response.email ?? email,
      name: response.name ?? `${base.charAt(0).toUpperCase()}${base.slice(1)}`,
      token: response.token,
      createdAt: response.createdAt ?? new Date().toISOString(),
    };
    localStorage.setItem(KEY, JSON.stringify(session));
    return session;
  }
  const base = email.split("@")[0] ?? "User";
  const session: Session = {
    email,
    name: base.charAt(0).toUpperCase() + base.slice(1),
    token: `mock-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
  };
  await simulate(null, 600);
  localStorage.setItem(KEY, JSON.stringify(session));
  return session;
}

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

/** TODO(api): POST /api/auth/logout to revoke the token. */
export function logout() {
  localStorage.removeItem(KEY);
}
