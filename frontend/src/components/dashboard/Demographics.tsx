import {
  Cell,
  Legend,
  Line,
  LineChart,
  CartesianGrid,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Demographics } from "@/types";
import { fmtNum } from "@/lib/format";

const COLORS = { Male: "var(--chart-male)", Female: "var(--chart-female)" } as const;
const tip = { borderRadius: 8, border: "1px solid var(--border)", background: "var(--card)" };

export function GenderDonut({ data }: { data: Demographics }) {
  const total = data.gender.reduce((a, g) => a + g.value, 0);
  return (
    <div className="relative h-60" role="img" aria-label="Gender distribution">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data.gender}
            dataKey="value"
            nameKey="name"
            innerRadius="62%"
            outerRadius="88%"
            paddingAngle={3}
            stroke="none"
          >
            {data.gender.map((g) => (
              <Cell key={g.name} fill={COLORS[g.name]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tip} formatter={(v: number) => fmtNum(v)} />
          <Legend verticalAlign="bottom" iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-x-0 top-[38%] text-center">
        <p className="text-2xl font-bold">{fmtNum(total)}</p>
        <p className="text-xs text-muted-foreground">visitors</p>
      </div>
    </div>
  );
}

export function GenderTimeline({ data }: { data: Demographics }) {
  return (
    <div className="h-60" role="img" aria-label="Male vs female visitors over time">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data.timeline} margin={{ left: -10, right: 8, top: 8 }}>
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
          <Tooltip contentStyle={tip} />
          <Legend iconType="circle" />
          <Line
            type="monotone"
            dataKey="male"
            name="Male"
            stroke="var(--chart-male)"
            strokeWidth={2.5}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="female"
            name="Female"
            stroke="var(--chart-female)"
            strokeWidth={2.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DemographicSummary({ data }: { data: Demographics }) {
  const total = data.gender.reduce((a, g) => a + g.value, 0) || 1;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {data.gender.map((g) => (
        <div key={g.name} className="rounded-lg border bg-muted/40 p-3">
          <p className="text-xs text-muted-foreground">{g.name}</p>
          <p className="text-lg font-semibold">{((g.value / total) * 100).toFixed(0)}%</p>
        </div>
      ))}
      {data.ageGroups.map((a) => (
        <div key={a.label} className="rounded-lg border bg-muted/40 p-3">
          <p className="text-xs text-muted-foreground">Age {a.label}</p>
          <p className="text-lg font-semibold">{a.pct}%</p>
        </div>
      ))}
    </div>
  );
}
