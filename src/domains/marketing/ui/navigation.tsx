"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { copy, pathFor, type Locale } from "@/domains/marketing/content/site";
import { Icon, Mark } from "./icons";

export function Navigation({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  if (pathname !== menuPath) {
    setMenuPath(pathname);
    setOpen(false);
  }
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const current = pathname.replace(/^\/ar(?=\/|$)/, "").replace(/^\/|\/$/g, "");
  useEffect(() => {
    if (!open) return;
    header.current?.querySelector<HTMLAnchorElement>("nav a")?.focus();
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const outside = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  return (
    <header
      className="site-header"
      ref={header}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <div className="container header-inner">
        <a
          className="brand"
          href={pathFor(locale)}
          aria-label={
            locale === "ar" ? "AM Labs، الصفحة الرئيسية" : "AM Labs home"
          }
        >
          <Mark />
          <span dir="ltr">
            AM Labs<span className="brand-dot">.</span>
          </span>
        </a>
        <nav
          id="main-navigation"
          className={`main-nav ${open ? "is-open" : ""}`}
          aria-label={locale === "ar" ? "التنقل الرئيسي" : "Main navigation"}
        >
          {["", "services", "work", "about"].map((path, i) => (
            <a
              key={path}
              href={pathFor(locale, path)}
              aria-current={
                (
                  path
                    ? current === path || current.startsWith(`${path}/`)
                    : !current
                )
                  ? "page"
                  : undefined
              }
            >
              {t.nav[i]}
            </a>
          ))}
          <a className="mobile-contact" href={pathFor(locale, "contact")}>
            {t.nav[4]}
          </a>
        </nav>
        <div className="header-actions">
          <LanguageLink locale={locale} />
          <a
            className="button button-small header-cta"
            href={pathFor(locale, "contact")}
          >
            {t.start}
            <Icon name="diagonal" />
          </a>
          <button
            ref={toggle}
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="main-navigation"
            onClick={() => setOpen(!open)}
            aria-label={open ? t.close : t.menu}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <noscript>
        <style>{`@media(max-width:899px){.main-nav{display:flex!important;position:static!important;flex-direction:row!important;flex-wrap:wrap;gap:8px 24px;grid-column:1/-1;padding:8px 0!important;border:0!important}.header-inner{display:grid;grid-template-columns:1fr auto;height:auto!important;min-height:78px;padding-block:12px}.header-actions{grid-column:2;grid-row:1}.menu-toggle{display:none!important}}`}</style>
      </noscript>
    </header>
  );
}

// Same-page link to the other language, shared by the header and footer.
export function LanguageLink({
  locale,
  className = "language-link",
}: {
  locale: Locale;
  className?: string;
}) {
  const pathname = usePathname();
  const current = pathname.replace(/^\/ar(?=\/|$)/, "").replace(/^\/|\/$/g, "");
  const other = locale === "en" ? "ar" : "en";
  return (
    <a
      className={className}
      href={pathFor(other, current)}
      lang={other}
      hrefLang={other}
      aria-label={
        locale === "en"
          ? "عرض هذه الصفحة بالعربية"
          : "View this page in English"
      }
    >
      {locale === "en" ? "العربية" : "English"}
    </a>
  );
}
