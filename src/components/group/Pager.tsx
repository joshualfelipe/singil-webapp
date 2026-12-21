import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PAGE_SIZES, type Pager as PagerState } from "@/hooks/usePager";

// Rows per page on the left, previous / next with the page number on the right
export function Pager({ pager }: { pager: PagerState }) {
  if (!pager.showPager) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
      <label className="flex items-center gap-2 text-muted-foreground">
        Rows per page
        <select
          className="select-chevron h-11 rounded-md border bg-background pl-3 text-foreground"
          value={pager.size}
          onChange={(event) => pager.changeSize(Number(event.target.value))}
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-center gap-2">
        <Button variant="outline" className="size-11 p-0" aria-label="Previous" disabled={!pager.hasPrevious} onClick={pager.previous}>
          <ChevronLeft className="size-5" />
        </Button>
        <span className="min-w-16 text-center text-muted-foreground">
          {pager.loading ? "Loading…" : `Page ${pager.page + 1}`}
        </span>
        <Button variant="outline" className="size-11 p-0" aria-label="Next" disabled={!pager.hasNext} onClick={pager.next}>
          <ChevronRight className="size-5" />
        </Button>
      </div>
    </div>
  );
}
