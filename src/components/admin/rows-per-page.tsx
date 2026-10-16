"use client";

import { useRouter } from "next/navigation";

const sizes = [5, 10, 25, 50] as const;

export function RowsPerPage({ per, links }: { per: number; links: Record<string, string> }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      Rows per page
      <select
        aria-label="Rows per page"
        data-slot="select-trigger"
        className="h-9 rounded-md border bg-background px-2 text-sm text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        value={String(per)}
        onChange={(event) => router.push(links[event.target.value] ?? "/admin/")}
      >
        {sizes.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
    </label>
  );
}
