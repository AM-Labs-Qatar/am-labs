"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyEmail({ email }: { email: string }) {
  const [message, setMessage] = useState("Copy email");
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => {
        void navigator.clipboard.writeText(email).then(
          () => setMessage("Copied"),
          () => setMessage("Copy did not work"),
        );
      }}
    >
      {message}
    </Button>
  );
}
