"use client";

import Link from "next/link";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function SectionTabs({
  tab,
  links,
}: {
  tab: string;
  links: { value: string; label: string; href: string }[];
}) {
  return (
    <Tabs value={tab} onValueChange={() => undefined}>
      <TabsList variant="line" aria-label="Client sections" className="h-9 w-full justify-start bg-transparent p-0">
        {links.map((item) => (
          <TabsTrigger key={item.value} value={item.value} asChild className="flex-none px-3">
            <Link href={item.href} aria-current={tab === item.value ? "page" : undefined}>
              {item.label}
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
