import type { EntryRecord } from "@/types";
import { fmtDateTime, fmtDwell } from "@/lib/format";
import { cn } from "@/lib/utils";

function StatusBadge({ status }: { status: EntryRecord["status"] }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold",
        status === "Inside" ? "bg-success-soft text-success" : "bg-muted text-muted-foreground",
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full",
          status === "Inside" ? "bg-success" : "bg-muted-foreground",
        )}
      />
      {status}
    </span>
  );
}

export function EntriesTable({ rows }: { rows: EntryRecord[] }) {
  return (
    <>
      <div className="hidden card-surface overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {["Visitor", "Entry time", "Exit time", "Dwell time", "Status"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-muted/40">
                <td className="px-4 py-3 font-medium">
                  {r.name}
                  <div className="text-xs font-normal text-muted-foreground">{r.id}</div>
                </td>
                <td className="px-4 py-3">{fmtDateTime(r.entryTime)}</td>
                <td className="px-4 py-3">
                  {r.exitTime ? (
                    fmtDateTime(r.exitTime)
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-4 py-3">{fmtDwell(r.dwellMinutes)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={r.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 md:hidden">
        {rows.map((r) => (
          <li key={r.id} className="card-surface p-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.id}</p>
              </div>
              <StatusBadge status={r.status} />
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <div>
                <dt className="text-muted-foreground">Entry</dt>
                <dd className="font-medium">{fmtDateTime(r.entryTime)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Exit</dt>
                <dd className="font-medium">{r.exitTime ? fmtDateTime(r.exitTime) : "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Dwell</dt>
                <dd className="font-medium">{fmtDwell(r.dwellMinutes)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
