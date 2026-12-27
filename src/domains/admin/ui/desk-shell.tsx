"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { logoutAction } from "@/app/admin/actions";
import { Mark } from "@/domains/marketing/ui/icons";
import { Inbox, LayoutDashboard, Users, Wallet } from "lucide-react";

export type DeskSection = "dashboard" | "leads" | "clients" | "payments";

const nav: {
  id: DeskSection;
  href: string;
  label: string;
  icon: typeof Users;
}[] = [
  {
    id: "dashboard",
    href: "/admin/",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  { id: "leads", href: "/admin/leads/", label: "Leads", icon: Inbox },
  { id: "clients", href: "/admin/clients/", label: "Clients", icon: Users },
  { id: "payments", href: "/admin/payments/", label: "Payments", icon: Wallet },
];

export function DeskShell({
  csrf,
  section,
  sectionLabel,
  children,
}: {
  csrf: string;
  section: DeskSection;
  sectionLabel: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const sidebar = useRef<HTMLElement>(null);
  const formId = useId();
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const controls = () =>
      Array.from(
        sidebar.current?.querySelectorAll<HTMLElement>("button,a[href]") ?? [],
      ).filter((el) => el.getClientRects().length);
    controls()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
      if (event.key === "Tab") {
        const items = controls();
        const first = items[0];
        const last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open]);

  return (
    <div className={`desk-workspace${open ? " nav-open" : ""}`}>
      {open ? (
        <button
          type="button"
          className="desk-nav-backdrop"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside
        ref={sidebar}
        className="desk-sidebar"
        aria-label="Administration navigation"
      >
        <div className="desk-sidebar-brand">
          <span aria-hidden="true">
            <Mark className="size-6" />
          </span>
          <div>
            <strong>AM Labs</strong>
            <small>ADMIN</small>
          </div>
          <button
            type="button"
            className="desk-mobile-close"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
          >
            ×
          </button>
        </div>
        <nav className="desk-sidebar-nav">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={section === item.id ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
        <div className="desk-sidebar-bottom">
          <a href="/" target="_blank" rel="noreferrer">
            View site
          </a>
          <form id={formId} action={logoutAction}>
            <input type="hidden" name="csrf" value={csrf} />
            <button
              type="submit"
              onClick={() => {
                router.refresh();
              }}
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="desk-main">
        <header className="desk-topbar">
          <div>
            <button
              type="button"
              className="desk-mobile-menu"
              aria-label="Open navigation"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              ☰
            </button>
            <span className="desk-breadcrumb">
              AM Labs
              <span>/</span>
              <strong>{sectionLabel}</strong>
            </span>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
