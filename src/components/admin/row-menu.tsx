"use client";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function RowMenu({ name, openHref, editHref, deleteHref }: { name: string; openHref: string; editHref: string; deleteHref: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Actions for ${name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <a href={openHref}>Open</a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={editHref}>Edit</a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={deleteHref}>Delete</a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
