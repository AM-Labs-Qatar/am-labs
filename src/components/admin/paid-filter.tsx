"use client";

import { useRouter } from "next/navigation";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { adminPath } from "@/server/admin/format";

const options = [
  ["", "All"],
  ["paid", "Paid"],
  ["unpaid", "Unpaid"],
  ["overdue", "Overdue"],
] as const;

export function PaidFilter({
  q,
  paid,
  client,
  tab,
  per = 10,
  sort = "",
  dir = "asc",
  path = "/admin/",
}: {
  q: string;
  paid: string;
  client?: string;
  tab?: string;
  per?: number;
  sort?: string;
  dir?: "asc" | "desc";
  path?: string;
}) {
  const router = useRouter();
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      spacing={0}
      value={paid || "all"}
      aria-label="Paid status"
      onValueChange={(next) => {
        if (!next) return;
        const value = next === "all" ? "" : next;
        router.push(
          adminPath(path, {
            q: q || undefined,
            paid: value || undefined,
            per: per !== 10 ? String(per) : undefined,
            sort: sort || undefined,
            dir: sort && dir === "desc" ? "desc" : undefined,
            client,
            tab: tab && tab !== "overview" ? tab : undefined,
          }),
        );
      }}
    >
      {options.map(([value, label]) => (
        <ToggleGroupItem key={label} value={value || "all"} className="px-2.5">
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
