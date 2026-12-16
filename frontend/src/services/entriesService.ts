import type { EntryFilters, EntryRecord, Paginated } from "@/types";
import { api, apiEnabled, simulate } from "./http";
import { buildEntries } from "./mockData";

type EntryExitResponse = {
  totalRecords: number;
  pageNumber: number;
  pageSize: number;
  records: Array<{
    personId: string;
    personName: string;
    entryUtc: number;
    exitUtc: number | null;
    dwellMinutes: number;
  }>;
};

let cache: EntryRecord[] | null = null;

function toEntryRecord(record: EntryExitResponse["records"][number]): EntryRecord {
  return {
    id: record.personId,
    name: record.personName,
    gender: "Unknown",
    entryTime: new Date(record.entryUtc).toISOString(),
    exitTime: record.exitUtc ? new Date(record.exitUtc).toISOString() : null,
    dwellMinutes: record.dwellMinutes,
    status: record.exitUtc ? "Exited" : "Inside",
  };
}


export async function getEntryExitRecords(
  filters: EntryFilters,
  page: number,
  pageSize: number,
): Promise<Paginated<EntryRecord>> {
  const search = filters.search.trim().toLowerCase();

  if (apiEnabled) {
    const toUtc = filters.to
      ? Date.parse(`${filters.to}T23:59:59.999Z`)
      : Date.now();

    const fromUtc = filters.from
      ? Date.parse(`${filters.from}T00:00:00.000Z`)
      : toUtc - 24 * 60 * 60 * 1000;

    const response = await api<EntryExitResponse>(
      "/api/analytics/entry-exit",
      {
        method: "POST",
        body: JSON.stringify({
          siteId: import.meta.env.VITE_DEFAULT_SITE_ID,
          fromUtc,
          toUtc,
          pageSize,
          pageNumber: page,
        }),
      },
    );

    const records = response.records.map(toEntryRecord);

    const filtered = records
      .filter(
        (record) =>
          !search || record.name.toLowerCase().includes(search),
      )
      .filter(
        (record) =>
          filters.status === "All" ||
          record.status === filters.status,
      );

    return {
      items: filtered,
      total: response.totalRecords,
      page,
      pageSize,
    };
  }

  cache ??= buildEntries();

  const filtered = cache.filter((record) => {
    if (search && !record.name.toLowerCase().includes(search)) {
      return false;
    }

    if (
      filters.gender !== "All" &&
      record.gender !== filters.gender
    ) {
      return false;
    }

    if (
      filters.status !== "All" &&
      record.status !== filters.status
    ) {
      return false;
    }

    const day = record.entryTime.slice(0, 10);

    return (
      (!filters.from || day >= filters.from) &&
      (!filters.to || day <= filters.to)
    );
  });

  const start = (page - 1) * pageSize;

  return simulate(
    {
      items: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
    },
    350,
  );
}
