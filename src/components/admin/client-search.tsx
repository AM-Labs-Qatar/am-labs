"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Command, CommandInput } from "@/components/ui/command";

export function ClientSearch({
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
      if (client) params.set("client", client);
      if (tab && tab !== "overview") params.set("tab", tab);
      const search = params.toString();
      router.replace(search ? `/admin/?${search}` : "/admin/");
    }, 200);
    return () => window.clearTimeout(timer);
  }, [client, paid, q, router, tab, value]);

  return (
    <Command shouldFilter={false} className="rounded-md border bg-background **:data-[slot=command-input-wrapper]:border-0 **:data-[slot=command-input-wrapper]:px-2">
      <CommandInput
        ref={inputRef}
        id="q"
        value={value}
        onValueChange={setValue}
        placeholder="Name, contact, or email"
        aria-label="Search clients"
        className="h-9 text-base"
      />
    </Command>
  );
}
