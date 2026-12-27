"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { dialCodes } from "@/domains/intake/copy";
import type { Locale } from "@/domains/marketing/content/site";

type DialCode = (typeof dialCodes)[number];

function matchesQuery(item: DialCode, query: string, locale: Locale) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const digits = q.replace(/\D/g, "");
  const name = (locale === "ar" ? item.ar : item.en).toLowerCase();
  const alt = (locale === "ar" ? item.en : item.ar).toLowerCase();
  if (name.includes(q) || alt.includes(q)) return true;
  if (item.code.includes(digits || q.replace(/^\+/, ""))) return true;
  if (`+${item.code}`.includes(q.replace(/\s/g, ""))) return true;
  return false;
}

export function DialPicker({
  value,
  locale,
  label,
  searchLabel,
  emptyLabel,
  disabled,
  onChange,
}: {
  value: string;
  locale: Locale;
  label: string;
  searchLabel: string;
  emptyLabel: string;
  disabled?: boolean;
  onChange: (code: string) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected =
    dialCodes.find((item) => item.code === value) ?? dialCodes[0];
  const filtered = useMemo(
    () => dialCodes.filter((item) => matchesQuery(item, query, locale)),
    [query, locale],
  );

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function pick(code: string) {
    onChange(code);
    setQuery("");
    setOpen(false);
  }

  return (
    <div className={`intake-dial${open ? " is-open" : ""}`} ref={rootRef}>
      <button
        type="button"
        className="intake-dial-trigger"
        disabled={disabled}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="intake-dial-flag" aria-hidden="true">
          {selected.flag}
        </span>
        <span className="intake-dial-code">+{selected.code}</span>
        <span className="intake-dial-caret" aria-hidden="true" />
      </button>

      {open ? (
        <div className="intake-dial-panel" role="presentation">
          <input
            ref={searchRef}
            className="intake-dial-search"
            type="search"
            value={query}
            placeholder={searchLabel}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label={searchLabel}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && filtered[0]) {
                event.preventDefault();
                pick(filtered[0].code);
              }
            }}
          />
          <ul
            className="intake-dial-list"
            id={listId}
            role="listbox"
            aria-label={label}
          >
            {filtered.length === 0 ? (
              <li className="intake-dial-empty">{emptyLabel}</li>
            ) : (
              filtered.map((item) => {
                const active = item.code === selected.code;
                return (
                  <li key={item.code} role="option" aria-selected={active}>
                    <button
                      type="button"
                      className={`intake-dial-option${active ? " is-active" : ""}`}
                      onClick={() => pick(item.code)}
                    >
                      <span className="intake-dial-flag" aria-hidden="true">
                        {item.flag}
                      </span>
                      <span className="intake-dial-name">
                        {locale === "ar" ? item.ar : item.en}
                      </span>
                      <span className="intake-dial-option-code">
                        +{item.code}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
