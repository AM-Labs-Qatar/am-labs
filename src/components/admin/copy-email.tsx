"use client";

import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [message, setMessage] = useState("Copy email");
  return (
    <button
      type="button"
      className="admin-quiet"
      onClick={() => {
        void navigator.clipboard.writeText(email).then(
          () => setMessage("Copied"),
          () => setMessage("Copy did not work"),
        );
      }}
    >
      {message}
    </button>
  );
}
