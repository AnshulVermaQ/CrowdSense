
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

function visiblePages(current: number, total: number) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = new Set<number>([1, total]);

  for (
    let page = Math.max(2, current - 1);
    page <= Math.min(total - 1, current + 1);
    page++
  ) {
    pages.add(page);
  }

  if (current <= 3) {
    [2, 3, 4, 5].forEach((p) => pages.add(p));
  }

  if (current >= total - 2) {
    [total - 4, total - 3, total - 2, total - 1].forEach(
      (p) => pages.add(p)
    );
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const result: Array<number | "ellipsis"> = [];

  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) {
      result.push("ellipsis");
    }
    result.push(page);
  });

  return result;
}

interface PaginationProps {
  currentPage?: number;
  initialPage?: number;
  totalPages: number;
  onPageChange?: (page: number) => void;
  className?: string;
  ariaLabel?: string;
}

export function Pagination({
  currentPage,
  initialPage = 1,
  totalPages,
  onPageChange,
  className,
  ariaLabel = "Pagination",
}: PaginationProps) {
  const [internalPage, setInternalPage] = useState(initialPage);

  const isControlled = currentPage !== undefined;
  const safeTotal = Number.isFinite(totalPages)
    ? Math.max(1, Math.floor(totalPages))
    : 1;

  const rawPage = isControlled ? currentPage : internalPage;
  const safePage = Math.min(Math.max(rawPage, 1), safeTotal);

  useEffect(() => {
    if (!isControlled) {
      setInternalPage((page) => Math.min(Math.max(page, 1), safeTotal));
    }
  }, [safeTotal, isControlled]);

  const goTo = (next: number) => {
    const page = Math.min(Math.max(next, 1), safeTotal);

    if (page === safePage) return;

    if (!isControlled) {
      setInternalPage(page);
    }

    onPageChange?.(page);
  };

  const pages = visiblePages(safePage, safeTotal);

  return (
    <nav aria-label={ariaLabel} className={className}>
      <ul className="flex items-center gap-1">
        <li>
          <button
            type="button"
            onClick={() => goTo(safePage - 1)}
            disabled={safePage === 1}
            aria-label="Previous page"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border text-sm hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </li>

        {pages.map((item, index) =>
          item === "ellipsis" ? (
            <li key={`ellipsis-${index}`} aria-hidden="true">
              <span className="inline-flex h-9 w-9 items-center justify-center text-sm text-muted-foreground">
                …
              </span>
            </li>
          ) : (
            <li key={item}>
              <button
                type="button"
                onClick={() => goTo(item)}
                aria-current={item === safePage ? "page" : undefined}
                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-md border px-3 text-sm ${
                  item === safePage
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                {item}
              </button>
            </li>
          )
        )}

        <li>
          <button
            type="button"
            onClick={() => goTo(safePage + 1)}
            disabled={safePage === safeTotal}
            aria-label="Next page"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border text-sm hover:bg-muted disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
