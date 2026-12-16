import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import type { MetricValue } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  icon: LucideIcon;
  metric: MetricValue | null;
  format: (n: number) => string;
  footer?: string;
  /** For metrics where lower is better */
  invert?: boolean;
}

export function StatCard({ title, icon: Icon, metric, format, footer, invert }: Props) {
  if (!metric) return <div className="card-surface h-40 animate-pulse" aria-busy />;
  const TrendIcon =
    metric.trend === "up" ? ArrowUpRight : metric.trend === "down" ? ArrowDownRight : Minus;
  const good = metric.trend === "flat" ? null : (metric.trend === "up") !== !!invert;
  return (
    <div className="card-surface group relative overflow-hidden p-5 transition-transform hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <span className="grid size-11 place-items-center rounded-xl bg-gradient-primary text-primary-foreground shadow-glow">
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-2 text-4xl font-extrabold tracking-tight">{format(metric.value)}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span
          className={cn(
            "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium",
            good === null
              ? "bg-muted text-muted-foreground"
              : good
                ? "bg-success-soft text-success"
                : "bg-critical-soft text-critical",
          )}
        >
          <TrendIcon className="size-3.5" aria-hidden />
          {Math.abs(metric.changePct).toFixed(1)}%
        </span>
        <span className="text-muted-foreground">
          {metric.yesterday > 0
            ? `vs yesterday (${format(metric.yesterday)})`
            : "No comparison data"}
        </span>
      </div>
      {footer && <p className="mt-2 text-xs text-muted-foreground">{footer}</p>}
    </div>
  );
}
