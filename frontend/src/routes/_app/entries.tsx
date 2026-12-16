import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { SearchX } from "lucide-react";
import { EntriesFiltersBar } from "@/components/entries/EntriesFilters";
import { EntriesTable } from "@/components/entries/EntriesTable";
import { Pagination } from "@/components/entries/Pagination";
import { ErrorState } from "@/components/ErrorState";
import { getEntryExitRecords } from "@/services/entriesService";
import type { EntryFilters, EntryRecord } from "@/types";

const PAGE_SIZE = 10;

export const Route = createFileRoute("/_app/entries")({
  head: () => ({
    meta: [
      { title: "Crowd Entries — Crowd Management System" },
      { name: "description", content: "Visitor entry and exit records." },
      { property: "og:title", content: "Crowd Entries — Crowd Management System" },
      { property: "og:description", content: "Visitor entry and exit records." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EntriesPage,
});

function EntriesPage() {
  const [filters, setFilters] = useState<EntryFilters>({
    search: "",
    gender: "All",
    status: "All",
    from: "",
    to: "",
  });
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<EntryRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getEntryExitRecords(filters, page, PAGE_SIZE);
      setRows(res.items);
      setTotal(res.total);
    } catch {
      setError("Couldn't load visitor records.");
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Crowd Entries</h1>
        <p className="text-sm text-muted-foreground">
          Every visitor's entry and exit, with dwell time and current status.
        </p>
      </div>
      <EntriesFiltersBar
        value={filters}
        onChange={(f) => {
          setFilters(f);
          setPage(1);
        }}
      />
      {error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="grid place-items-center gap-2 rounded-xl border bg-card py-16 text-center text-muted-foreground">
          <SearchX className="size-8" />
          <p className="font-medium text-foreground">No visitors match these filters</p>
          <p className="text-sm">Try a different name or widen the date range.</p>
        </div>
      ) : (
        <EntriesTable rows={rows} />
      )}
      {!error && total > 0 && (
  <Pagination className="flex justify-center w-full"
    currentPage={page}
    totalPages={Math.ceil(total / PAGE_SIZE)}
    onPageChange={setPage}
  />
)}
    </div>
  );
}
