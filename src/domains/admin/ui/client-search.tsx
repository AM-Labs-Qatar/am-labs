"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export function ClientSearch({
  q,
  paid,
  stage = "",
  per = 10,
  sort = "",
  dir = "asc",
  path = "/admin/clients/",
}: {
  q: string;
  paid: string;
  stage?: string;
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
      if (stage) params.set("stage", stage);
      if (per !== 10) params.set("per", String(per));
      if (sort) params.set("sort", sort);
      if (sort && dir === "desc") params.set("dir", "desc");
      const search = params.toString();
      router.replace(search ? `${path}?${search}` : path);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [dir, paid, path, per, q, router, sort, stage, value]);

  return (
    <input
      ref={inputRef}
      id="q"
      className="desk-search"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      placeholder="Search name, contact, or email"
      aria-label="Search clients"
      aria-keyshortcuts="Meta+K"
      autoComplete="off"
    />
  );
}
