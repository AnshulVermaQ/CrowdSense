import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { TopBar } from "@/components/layout/TopBar";
import { VenueContext } from "@/components/layout/VenueContext";
import { getSession } from "@/services/authService";
import type { Session } from "@/types";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [menu, setMenu] = useState(false);
  const [venueId] = useState(import.meta.env.VITE_DEFAULT_SITE_ID ?? "v1");

  // Mock client-side guard. TODO(api): validate the token with GET /api/auth/me.
  useEffect(() => {
    const s = getSession();
    if (!s) void navigate({ to: "/" });
    else {
      setSession(s);
      setReady(true);
    }
  }, [navigate]);

  if (!ready) return <div className="min-h-screen bg-background" />;

  return (
    <VenueContext.Provider value={{ venueId, bumpNotifications: () => {} }}>
      <div className="flex min-h-screen w-full bg-background bg-gradient-page">
        <AppSidebar open={menu} onClose={() => setMenu(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar onMenu={() => setMenu(true)} session={session} />
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </VenueContext.Provider>
  );
}
