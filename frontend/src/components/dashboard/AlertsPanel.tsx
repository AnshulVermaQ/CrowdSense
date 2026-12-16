import { BellOff } from "lucide-react";
import type { CrowdAlert } from "@/types";
import { AlertItem } from "./AlertItem";
import { ChartCard } from "./ChartCard";

export function AlertsPanel({
  alerts,
  loading,
  onDismiss,
  onClear,
}: {
  alerts: CrowdAlert[];
  loading: boolean;
  onDismiss: (id: string) => void;
  onClear: () => void;
}) {
  return (
    <ChartCard
      title="Live alerts"
      subtitle="Entry and exit activity"
      action={
        alerts.length > 0 ? (
          <button onClick={onClear} className="text-sm font-medium text-primary hover:underline">
            Clear all
          </button>
        ) : null
      }
      className="flex flex-col"
    >
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="grid place-items-center gap-2 py-12 text-center text-muted-foreground">
          <BellOff className="size-8" />
          <p className="text-sm">No active alerts. New activity will appear here.</p>
        </div>
      ) : (
        <ul className="max-h-[560px] space-y-2 overflow-y-auto pr-1" aria-live="polite">
          {alerts.map((a) => (
            <AlertItem key={a.id} alert={a} onDismiss={onDismiss} />
          ))}
        </ul>
      )}
    </ChartCard>
  );
}
