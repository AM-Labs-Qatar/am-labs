"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Command, CommandInput } from "@/components/ui/command";

export function ClientSearch({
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
  const [value, setValue] = useState(q);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (value === q) return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (value) params.set("q", value);
      if (paid) params.set("paid", paid);
      if (per !== 10) params.set("per", String(per));
      if (sort) params.set("sort", sort);
      if (sort && dir === "desc") params.set("dir", "desc");
      if (client) params.set("client", client);
      if (tab && tab !== "overview") params.set("tab", tab);
      const search = params.toString();
      router.replace(search ? `${path}?${search}` : path);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [client, dir, paid, path, per, q, router, sort, tab, value]);

  return (
    <div className="relative min-w-0 flex-1">
    <Command shouldFilter={false} className="rounded-md border bg-background **:data-[slot=command-input-wrapper]:border-0 **:data-[slot=command-input-wrapper]:pe-10 **:data-[slot=command-input-wrapper]:px-2">
      <CommandInput
        ref={inputRef}
        id="q"
        value={value}
        onValueChange={setValue}
        placeholder="Name, contact, or email"
        aria-label="Search clients"
        aria-keyshortcuts="Meta+K"
        className="h-9 text-base"
      />
    </Command>
    <kbd className="pointer-events-none absolute end-3 top-1/2 hidden -translate-y-1/2 text-xs text-muted-foreground md:block" aria-hidden="true">
      ⌘K
    </kbd>
    </div>
  );
}
