import type {
  CrowdAlert,
  Demographics,
  DwellTimeMetric,
  FootfallMetric,
  MetricValue,
  OccupancyMetric,
} from "@/types";
import { api, apiEnabled, simulate } from "./http";
import { makeAlert, seeded, VENUES } from "./mockData";

type OccupancyResponse = { buckets: Array<{ local: string; avg: number }> };
type FootfallResponse = { footfall: number };
type DwellResponse = { avgDwellMinutes: number };
type DemographicsResponse = {
  buckets: Array<{ local: string; male: number; female: number }>;
};

function metric(value: number, yesterday: number): MetricValue {
  const changePct = yesterday === 0 ? 0 : ((value - yesterday) / yesterday) * 100;
  return {
    value,
    yesterday,
    changePct,
    trend: Math.abs(changePct) < 0.5 ? "flat" : changePct > 0 ? "up" : "down",
  };
}

function venueSeed(venueId: string) {
  return venueId.split("").reduce((total, char) => total + char.charCodeAt(0), 0) * 97;
}

function requestPayload(siteId: string) {
  const toUtc = Date.now();
  return { siteId, fromUtc: toUtc - 24 * 60 * 60 * 1000, toUtc };
}

function liveSiteId(venueId: string) {
  return import.meta.env.VITE_DEFAULT_SITE_ID ?? venueId;
}

function post<T>(path: string, body: Record<string, unknown>) {
  return api<T>(path, { method: "POST", body: JSON.stringify(body) });
}

function chartTime(local: string) {
  return local.split(" ")[1]?.slice(0, 5) ?? local;
}

export async function getOccupancy(venueId: string): Promise<OccupancyMetric> {
  if (apiEnabled) {
    const response = await post<OccupancyResponse>(
      "/api/analytics/occupancy",
      requestPayload(liveSiteId(venueId)),
    );
    const value = response.buckets.at(-1)?.avg ?? 0;
    return {
      ...metric(value, 0),
      capacity: 0,
      timeline: response.buckets.map((bucket) => ({
        time: chartTime(bucket.local),
        occupancy: bucket.avg,
      })),
    };
  }

  const random = seeded(venueSeed(venueId));
  const capacity = 1500;
  const timeline = Array.from({ length: 13 }, (_, index) => {
    const hour = 8 + index;
    const peak = Math.sin((index / 12) * Math.PI);
    return {
      time: `${hour.toString().padStart(2, "0")}:00`,
      occupancy: Math.round(150 + peak * 900 + random() * 120),
    };
  });
  const value = timeline.at(-1)?.occupancy ?? 0;
  return simulate({ ...metric(value, Math.round(value * 0.92)), capacity, timeline });
}

export async function getFootfall(venueId: string): Promise<FootfallMetric> {
  if (apiEnabled) {
    const response = await post<FootfallResponse>(
      "/api/analytics/footfall",
      requestPayload(liveSiteId(venueId)),
    );
    return metric(response.footfall, 0);
  }
  const random = seeded(venueSeed(venueId) + 1);
  const value = Math.round(4200 + random() * 1800);
  return simulate(metric(value, Math.round(value * (0.85 + random() * 0.25))));
}

export async function getDwellTime(venueId: string): Promise<DwellTimeMetric> {
  if (apiEnabled) {
    const response = await post<DwellResponse>(
      "/api/analytics/dwell",
      requestPayload(liveSiteId(venueId)),
    );
    return metric(response.avgDwellMinutes, 0);
  }
  const random = seeded(venueSeed(venueId) + 2);
  const value = Math.round(38 + random() * 30);
  return simulate(metric(value, Math.round(value * (0.9 + random() * 0.2))));
}

export async function getDemographics(venueId: string): Promise<Demographics> {
  if (apiEnabled) {
    const response = await post<DemographicsResponse>(
      "/api/analytics/demographics",
      requestPayload(liveSiteId(venueId)),
    );
    const male = response.buckets.reduce((total, bucket) => total + bucket.male, 0);
    const female = response.buckets.reduce((total, bucket) => total + bucket.female, 0);
    return {
      gender: [
        { name: "Male", value: male },
        { name: "Female", value: female },
      ],
      timeline: response.buckets.map((bucket) => ({
        time: chartTime(bucket.local),
        male: bucket.male,
        female: bucket.female,
      })),
      ageGroups: [],
    };
  }

  const random = seeded(venueSeed(venueId) + 3);
  const timeline = Array.from({ length: 13 }, (_, index) => {
    const peak = Math.sin((index / 12) * Math.PI);
    return {
      time: `${(8 + index).toString().padStart(2, "0")}:00`,
      male: Math.round(80 + peak * 420 + random() * 60),
      female: Math.round(70 + peak * 380 + random() * 60),
    };
  });
  const male = timeline.reduce((total, point) => total + point.male, 0);
  const female = timeline.reduce((total, point) => total + point.female, 0);
  return simulate({
    gender: [
      { name: "Male", value: male },
      { name: "Female", value: female },
    ],
    timeline,
    ageGroups: [
      { label: "Under 18", pct: 14 },
      { label: "18–34", pct: 43 },
      { label: "35–54", pct: 29 },
      { label: "55+", pct: 14 },
    ],
  });
}

export async function getAlerts(venueId: string): Promise<CrowdAlert[]> {
  if (apiEnabled) return [];
  const random = seeded(venueSeed(venueId) + 4);
  const venue = VENUES.find((item) => item.id === venueId)?.name ?? "Venue";
  const now = Date.now();
  return simulate(
    Array.from({ length: 6 }, (_, index) =>
      makeAlert(random, venue, new Date(now - index * 4 * 60000)),
    ),
  );
}
