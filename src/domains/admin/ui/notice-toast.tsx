"use client";

import { useEffect } from "react";
import { toast } from "sonner";

const messageFor = {
  expired: "The form expired. Reload and try again.",
  missing: "That record was not found.",
} as const;

export function NoticeToast({ notice }: { notice?: string }) {
  useEffect(() => {
    if (!notice) return;
    const message =
      notice === "expired" || notice === "missing"
        ? messageFor[notice]
        : "Could not save that change.";
    toast.error(message);
  }, [notice]);
  return null;
}
