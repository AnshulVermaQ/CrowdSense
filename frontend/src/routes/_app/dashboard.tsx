import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Clock, Footprints, RefreshCw, Users } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { ChartCard, ChartSkeleton } from "@/components/dashboard/ChartCard";
import { OccupancyChart } from "@/components/dashboard/OccupancyChart";
import {
  DemographicSummary,
  GenderDonut,
  GenderTimeline,
} from "@/components/dashboard/Demographics";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { ErrorState } from "@/components/ErrorState";
import { useVenue } from "@/components/layout/VenueContext";
import {
  getAlerts,
  getDemographics,
  getDwellTime,
  getFootfall,
  getOccupancy,
} from "@/services/dashboardService";
import { subscribeToLiveUpdates } from "@/services/realtime";
import { fmtDwell, fmtNum } from "@/lib/format";
import type {
  CrowdAlert,
  Demographics,
  DwellTimeMetric,
  FootfallMetric,
  OccupancyMetric,
} from "@/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Overview — Crowd Management System" },
      { name: "description", content: "Live occupancy, footfall, dwell time and demographics." },
      { property: "og:title", content: "Overview — Crowd Management System" },
      {
        property: "og:description",
        content: "Live occupancy, footfall, dwell time and demographics.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { venueId, bumpNotifications } = useVenue();
  const liveFeedConfigured = Boolean(import.meta.env.VITE_SOCKET_URL);
  const [occ, setOcc] = useState<OccupancyMetric | null>(null);
  const [foot, setFoot] = useState<FootfallMetric | null>(null);
  const [dwell, setDwell] = useState<DwellTimeMetric | null>(null);
  const [demo, setDemo] = useState<Demographics | null>(null);
  const [alerts, setAlerts] = useState<CrowdAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setOcc(null);
    setFoot(null);
    setDwell(null);
    setDemo(null);
    try {
      const [o, f, d, dm, a] = await Promise.all([
        getOccupancy(venueId),
        getFootfall(venueId),
        getDwellTime(venueId),
        getDemographics(venueId),
        getAlerts(venueId),
      ]);
      setOcc(o);
      setFoot(f);
      setDwell(d);
      setDemo(dm);
      setAlerts(a);
    } catch {
      setError("We couldn't load the dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [venueId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    return subscribeToLiveUpdates(venueId, (event) => {
      if (event.type === "occupancy") {
        setOcc((previous) => {
          if (!previous) return previous;
          const timeline = [
            ...previous.timeline,
            { time: event.time, occupancy: event.occupancy },
          ].slice(-24);
          return { ...previous, value: event.occupancy, timeline };
        });
        return;
      }

      setAlerts((previous) => [event.alert, ...previous].slice(0, 30));
      bumpNotifications(1);
    });
  }, [venueId, bumpNotifications]);

  if (error) return <ErrorState message={error} onRetry={() => void load()} />;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground">
            Live and historical crowd insights for your venue.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium",
              liveFeedConfigured
                ? "border-success/40 bg-success-soft text-success"
                : "border-muted-foreground/30 bg-muted text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "size-2 rounded-full",
                liveFeedConfigured ? "bg-success" : "bg-muted-foreground",
              )}
            />
            {liveFeedConfigured ? "Live feed" : "Live feed not configured"}
          </span>
          <button
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-sm font-medium hover:bg-muted disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring outline-hidden"
          >
            <RefreshCw className={cn("size-4", loading && "animate-spin")} /> Refresh
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Live Occupancy"
          icon={Users}
          metric={occ}
          format={fmtNum}
          {...(occ && occ.capacity > 0
            ? {
                footer: `${Math.round((occ.value / occ.capacity) * 100)}% of ${fmtNum(occ.capacity)} capacity`,
              }
            : {})}
        />
        <StatCard title="Today's Footfall" icon={Footprints} metric={foot} format={fmtNum} />
        <StatCard title="Average Dwell Time" icon={Clock} metric={dwell} format={fmtDwell} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <ChartCard
            title="Occupancy timeline"
            subtitle="People inside the venue throughout the day"
          >
            {occ ? (
              <OccupancyChart data={occ.timeline} capacity={occ.capacity} />
            ) : (
              <ChartSkeleton h={288} />
            )}
          </ChartCard>
          <ChartCard title="Demographics" subtitle="Gender split and trends for today">
            {demo ? (
              <div className="space-y-5">
                <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
                  <GenderDonut data={demo} />
                  <GenderTimeline data={demo} />
                </div>
                <DemographicSummary data={demo} />
              </div>
            ) : (
              <ChartSkeleton h={320} />
            )}
          </ChartCard>
        </div>
        <AlertsPanel
          alerts={alerts}
          loading={loading}
          onDismiss={(id) => setAlerts((a) => a.filter((x) => x.id !== id))}
          onClear={() => setAlerts([])}
        />
      </div>
    </div>
  );
}
