// Shared domain types. Keep these aligned with the future REST API contracts.

export type Trend = "up" | "down" | "flat";

export interface Session {
  email: string;
  name: string;
  token: string;
  createdAt: string;
}

export interface Venue {
  id: string;
  name: string;
}

export interface MetricValue {
  value: number;
  yesterday: number;
  /** Percentage change vs yesterday, e.g. 12.5 */
  changePct: number;
  trend: Trend;
}

export interface OccupancyPoint {
  time: string;
  occupancy: number;
}

export interface OccupancyMetric extends MetricValue {
  capacity: number;
  timeline: OccupancyPoint[];
}

export type FootfallMetric = MetricValue;

/** Dwell time in minutes */
export type DwellTimeMetric = MetricValue;

export interface GenderSplit {
  name: "Male" | "Female";
  value: number;
}

export interface GenderTimePoint {
  time: string;
  male: number;
  female: number;
}

export interface Demographics {
  gender: GenderSplit[];
  timeline: GenderTimePoint[];
  ageGroups: { label: string; pct: number }[];
}

export type AlertSeverity = "info" | "warning" | "critical";
export type AlertKind = "entry" | "exit";

export interface CrowdAlert {
  id: string;
  kind: AlertKind;
  visitor: string;
  zone: string;
  site: string;
  severity: AlertSeverity;
  timestamp: string; // ISO
}

export type Gender = "Male" | "Female" | "Unknown";
export type VisitorStatus = "Inside" | "Exited";

export interface EntryRecord {
  id: string;
  name: string;
  gender: Gender;
  entryTime: string; // ISO
  exitTime: string | null; // ISO
  dwellMinutes: number;
  status: VisitorStatus;
}

export interface EntryFilters {
  search: string;
  gender: Exclude<Gender, "Unknown"> | "All";
  status: VisitorStatus | "All";
  from: string; // yyyy-mm-dd or ""
  to: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
