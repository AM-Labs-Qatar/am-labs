"use client";

import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer } from "@/components/ui/chart";
import { formatMoney } from "@/server/admin/format";
import type { DayPoint } from "@/server/admin/overview";

export function PaymentsChart({ series }: { series: DayPoint[] }) {
  return (
    <ChartContainer
      config={{ amount: { label: "Paid", color: "var(--accent)" } }}
      className="aspect-auto h-64"
    >
      <AreaChart data={series} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} interval={6} />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={56}
          tickFormatter={(value: number) =>
            new Intl.NumberFormat("en-QA", { maximumFractionDigits: 0 }).format(value / 100)
          }
        />
        <Tooltip
          formatter={(value) => formatMoney(Number(value), "QAR")}
          labelFormatter={(label) => String(label)}
        />
        <Area dataKey="amount" name="Paid" stroke="var(--accent)" fill="var(--tint)" strokeWidth={2} type="monotone" />
      </AreaChart>
    </ChartContainer>
  );
}
