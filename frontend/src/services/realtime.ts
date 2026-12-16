import { io } from "socket.io-client";
import type { CrowdAlert } from "@/types";

export type LiveEvent =
  { type: "occupancy"; occupancy: number; time: string } | { type: "alert"; alert: CrowdAlert };

type UnknownRecord = Record<string, unknown>;

function object(value: unknown): UnknownRecord {
  return value !== null && typeof value === "object" ? (value as UnknownRecord) : {};
}

function text(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function number(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function occupancyFrom(payload: unknown) {
  const data = object(payload);
  return number(data.occupancy ?? data.count ?? data.liveOccupancy ?? data.currentOccupancy);
}

function alertFrom(payload: unknown): CrowdAlert {
  const data = object(payload);
  const action = text(data.action ?? data.actionType ?? data.type, "entry").toLowerCase();
  const severity = text(data.severity, "info").toLowerCase();

  return {
    id: text(data.id ?? data.alertId, crypto.randomUUID()),
    kind: action === "exit" ? "exit" : "entry",
    visitor: text(data.visitor ?? data.personName ?? data.personId, "Visitor activity"),
    zone: text(data.zone ?? data.zoneName ?? data.floor, "Unknown zone"),
    site: text(data.site ?? data.siteName ?? data.siteId, "Selected site"),
    severity: severity === "critical" || severity === "warning" ? severity : "info",
    timestamp: text(data.timestamp ?? data.createdAt, new Date().toISOString()),
  };
}

export function subscribeToLiveUpdates(_siteId: string, handler: (event: LiveEvent) => void) {
  const socketUrl = import.meta.env.VITE_SOCKET_URL;

  if (!socketUrl) {
    return () => {};
  }

  const socket = io(socketUrl, {
    transports: ["websocket"],
  });

  socket.on("live_occupancy", (payload: unknown) => {
    handler({
      type: "occupancy",
      occupancy: occupancyFrom(payload),
      time: new Date().toTimeString().slice(0, 5),
    });
  });

  socket.on("alert", (payload: unknown) => {
    handler({ type: "alert", alert: alertFrom(payload) });
  });

  return () => socket.disconnect();
}
