import { Search, X } from "lucide-react";
import type { EntryFilters } from "@/types";

const field =
  "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring outline-hidden";

export function EntriesFiltersBar({
  value,
  onChange,
}: {
  value: EntryFilters;
  onChange: (f: EntryFilters) => void;
}) {
  const set = <K extends keyof EntryFilters>(k: K, v: EntryFilters[K]) =>
    onChange({ ...value, [k]: v });
  const dirty = value.search || value.status !== "All" || value.from || value.to;
  return (
    <div className="grid gap-3 card-surface p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
      <label className="relative sm:col-span-2 lg:col-span-1">
        <span className="sr-only">Search visitor name</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          className={`${field} pl-9`}
          placeholder="Search visitor name…"
          value={value.search}
          onChange={(e) => set("search", e.target.value)}
        />
      </label>
      <label>
        <span className="sr-only">Status</span>
        <select
          className={field}
          value={value.status}
          onChange={(e) => set("status", e.target.value as EntryFilters["status"])}
        >
          <option value="All">All statuses</option>
          <option>Inside</option>
          <option>Exited</option>
        </select>
      </label>
      <label>
        <span className="sr-only">From date</span>
        <input
          type="date"
          className={field}
          value={value.from}
          onChange={(e) => set("from", e.target.value)}
          aria-label="From date"
        />
      </label>
      <label>
        <span className="sr-only">To date</span>
        <input
          type="date"
          className={field}
          value={value.to}
          onChange={(e) => set("to", e.target.value)}
          aria-label="To date"
        />
      </label>
      <button
        disabled={!dirty}
        onClick={() => onChange({ search: "", gender: "All", status: "All", from: "", to: "" })}
        className="inline-flex h-10 items-center justify-center gap-1 rounded-lg border px-3 text-sm font-medium hover:bg-muted disabled:opacity-40"
      >
        <X className="size-4" /> Reset
      </button>
    </div>
  );
}
