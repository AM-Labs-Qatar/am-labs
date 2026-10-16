"use client";

import { useId } from "react";
import { logoutAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AccountMenu({ csrf, compact = false }: { csrf: string; compact?: boolean }) {
  const formId = useId();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className={compact ? undefined : "w-full justify-between"} aria-label="Account">
          Account
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={compact ? "end" : "start"} className="w-56">
        <DropdownMenuLabel>AM Labs</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <form id={formId} action={logoutAction}>
          <input type="hidden" name="csrf" value={csrf} />
          <DropdownMenuItem asChild>
            <button type="submit" className="w-full">
              Log out
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
