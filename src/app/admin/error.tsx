"use client";

import { Button } from "@/shared/ui/button";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-dvh place-items-center p-6" id="main">
      <div className="grid max-w-md gap-3">
        <h1 className="text-[28px] leading-tight font-[550]">
          Something went wrong
        </h1>
        <p>
          The admin desk could not load. Check the database connection, then try
          again.
        </p>
        <Button type="button" className="w-fit" onClick={() => reset()}>
          Try again
        </Button>
      </div>
    </main>
  );
}
