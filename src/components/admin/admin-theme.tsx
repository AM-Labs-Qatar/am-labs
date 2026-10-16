"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";

export function AdminTheme({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange storageKey="am-admin-theme">
      {children}
    </ThemeProvider>
  );
}
