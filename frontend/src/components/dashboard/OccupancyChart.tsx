import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { OccupancyPoint } from "@/types";

export function OccupancyChart({ data, capacity }: { data: OccupancyPoint[]; capacity: number }) {
  return (
    <div className="h-72" role="img" aria-label="Occupancy over time">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: -10, right: 8, top: 8 }}>
          <defs>
            <linearGradient id="occ" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            tickLine={false}
            axisLine={false}
            minTickGap={16}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 8,
              border: "1px solid var(--border)",
              background: "var(--card)",
            }}
          />
          <ReferenceLine
            y={capacity}
            stroke="var(--critical)"
            strokeDasharray="4 4"
            label={{
              value: "Capacity",
              fill: "var(--critical)",
              fontSize: 11,
              position: "insideTopRight",
            }}
          />
          <Area
            type="monotone"
            dataKey="occupancy"
            name="Occupancy"
            stroke="var(--primary)"
            strokeWidth={2.5}
            fill="url(#occ)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
