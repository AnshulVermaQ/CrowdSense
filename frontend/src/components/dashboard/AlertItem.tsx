import { LogIn, LogOut, X } from "lucide-react";
import type { AlertSeverity, CrowdAlert } from "@/types";
import { fmtTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const SEV: Record<AlertSeverity, string> = {
  info: "bg-primary-soft text-primary",
  warning: "bg-warning-soft text-warning",
  critical: "bg-critical-soft text-critical",
};

export function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  return (
    <span
      className={cn("rounded-full px-2 py-0.5 text-xs font-semibold capitalize", SEV[severity])}
    >
      {severity}
    </span>
  );
}

export function AlertItem({
  alert,
  onDismiss,
}: {
  alert: CrowdAlert;
  onDismiss: (id: string) => void;
}) {
  const Icon = alert.kind === "entry" ? LogIn : LogOut;
  return (
    <li className="flex gap-3 rounded-xl border border-border/60 bg-card/60 p-3 transition-colors hover:bg-primary-soft/50 animate-in fade-in slide-in-from-top-1">
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-lg",
          alert.kind === "entry"
            ? "bg-success-soft text-success"
            : "bg-muted text-muted-foreground",
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-medium">
            {alert.visitor}{" "}
            <span className="font-normal text-muted-foreground">
              {alert.kind === "entry" ? "entered" : "exited"}
            </span>
          </p>
          <SeverityBadge severity={alert.severity} />
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {alert.zone} · {alert.site} · {fmtTime(alert.timestamp)}
        </p>
      </div>
      <button
        onClick={() => onDismiss(alert.id)}
        className="h-fit rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring outline-hidden"
        aria-label={`Dismiss alert for ${alert.visitor}`}
      >
        <X className="size-4" />
      </button>
    </li>
  );
}
