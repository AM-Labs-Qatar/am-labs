"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Sheet, SheetContent } from "@/components/ui/sheet";

export function ClientSheet({ closeHref, children }: { closeHref: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <Sheet open onOpenChange={(open) => { if (!open) router.push(closeHref); }}>
      <SheetContent className="w-full gap-0 overflow-y-auto overscroll-contain p-0 sm:max-w-xl">
        {children}
      </SheetContent>
    </Sheet>
  );
}
