import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Activity, Eye, EyeOff, Loader2, Info } from "lucide-react";
import { DEMO_ACCOUNT, EMAIL_RE, getSession, login } from "@/services/authService";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign in — Crowd Management System" },
      {
        name: "description",
        content: "Sign in to monitor live occupancy, footfall and visitor activity.",
      },
      { property: "og:title", content: "Sign in — Crowd Management System" },
      {
        property: "og:description",
        content: "Sign in to monitor live occupancy, footfall and visitor activity.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (getSession()) void navigate({ to: "/dashboard" });
  }, [navigate]);

  const emailErr = !email
    ? "Email is required."
    : !EMAIL_RE.test(email)
      ? "Enter a valid email address."
      : null;
  const pwErr = !password
    ? "Password is required."
    : password.length < 6
      ? "Password must be at least 6 characters."
      : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setFormError(null);
    if (emailErr || pwErr) return;
    setSubmitting(true);
    try {
      await login(email, password);
      void navigate({ to: "/dashboard" });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const input = (bad: boolean) =>
    `h-11 w-full rounded-lg border bg-card px-3 text-sm outline-hidden focus-visible:ring-2 ${bad ? "border-critical focus-visible:ring-critical/40" : "border-input focus-visible:ring-ring"}`;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <Activity className="size-5" />
          </span>
          <span className="text-lg font-semibold text-sidebar-accent-foreground">Kloudspot</span>
        </div>
        <div>
          <h2 className="text-4xl font-bold leading-tight text-sidebar-accent-foreground">
            Know exactly who's in your venue — right now.
          </h2>
          <p className="mt-4 max-w-md text-sidebar-foreground">
            Live occupancy, footfall, dwell time and demographic insights across every site you
            manage.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[
            ["1,284", "Live occupancy"],
            ["5,921", "Footfall today"],
            ["47m", "Avg dwell"],
          ].map(([v, l]) => (
            <div
              key={l}
              className="rounded-2xl border border-sidebar-border bg-sidebar-accent/60 p-4 backdrop-blur"
            >
              <p className="text-2xl font-bold text-sidebar-accent-foreground">{v}</p>
              <p className="text-xs">{l}</p>
            </div>
          ))}
        </div>
      </aside>

      <main className="flex items-center justify-center bg-background bg-gradient-page p-6">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome to the Crowd Management System
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to your account to continue.</p>

          <div className="mt-6 flex gap-2 rounded-lg border border-primary/20 bg-primary-soft p-3 text-sm">
            <Info className="mt-0.5 size-4 shrink-0 text-primary" />
            <p>
              Demo account:{" "}
              <button
                type="button"
                className="font-semibold text-primary underline-offset-2 hover:underline"
                onClick={() => {
                  setEmail(DEMO_ACCOUNT.email);
                  setPassword(DEMO_ACCOUNT.password);
                }}
              >
                {DEMO_ACCOUNT.email} / {DEMO_ACCOUNT.password}
              </button>
            </p>
          </div>

          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            {formError && (
              <p role="alert" className="rounded-lg bg-critical-soft p-3 text-sm text-critical">
                {formError}
              </p>
            )}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
                Email / Login ID
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                aria-invalid={touched.email && !!emailErr}
                aria-describedby="email-err"
                className={input(touched.email && !!emailErr)}
                placeholder="you@company.com"
              />
              {touched.email && emailErr && (
                <p id="email-err" className="mt-1 text-xs text-critical">
                  {emailErr}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                  aria-invalid={touched.password && !!pwErr}
                  aria-describedby="pw-err"
                  className={`${input(touched.password && !!pwErr)} pr-11`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring outline-hidden"
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {touched.password && pwErr && (
                <p id="pw-err" className="mt-1 text-xs text-critical">
                  {pwErr}
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-primary text-sm font-semibold text-primary-foreground shadow-glow hover:opacity-95 disabled:opacity-70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 outline-hidden"
            >
              {submitting && <Loader2 className="size-4 animate-spin" />} Sign in
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
