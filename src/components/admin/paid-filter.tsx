"use client";

import { useRouter } from "next/navigation";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { adminHref } from "@/server/admin/format";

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
}: {
  q: string;
  paid: string;
  client?: string;
  tab?: string;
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
          adminHref({
            q: q || undefined,
            paid: value || undefined,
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
