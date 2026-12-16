import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Crowd Management System" },
      { name: "description", content: "Account and venue settings." },
      { property: "og:title", content: "Settings — Crowd Management System" },
      { property: "og:description", content: "Account and venue settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <div className="grid place-items-center gap-3 rounded-xl border bg-card p-12 text-center">
      <Settings className="size-10 text-muted-foreground" />
      <h1 className="text-xl font-semibold">Settings</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        Venue configuration, capacity thresholds and alert rules will live here.
      </p>
    </div>
  ),
});
