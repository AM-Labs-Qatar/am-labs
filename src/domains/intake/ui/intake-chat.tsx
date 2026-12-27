"use client";

import {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  budgetOptions,
  defaultDialCode,
  intakeCopy,
} from "@/domains/intake/copy";
import { composePhone } from "@/domains/intake/validate";
import {
  copy,
  pathFor,
  whatsappLink,
  type Locale,
} from "@/domains/marketing/content/site";
import { Mark, WhatsAppIcon } from "@/domains/marketing/ui/icons";
import { DialPicker } from "./dial-picker";
import "./intake.css";

type Phase = "idea" | "example" | "budget" | "whatsapp" | "extra" | "done";

type Message = { id: number; role: "bot" | "user"; text: string };

const Bubble = memo(function Bubble({
  role,
  text,
}: {
  role: Message["role"];
  text: string;
}) {
  return <div className={`intake-bubble ${role}`}>{text}</div>;
});

type Draft = {
  idea: string;
  example: string;
  budget: string;
  phone: string;
  extra: string;
};

const emptyDraft = (): Draft => ({
  idea: "",
  example: "",
  budget: "",
  phone: "",
  extra: "",
});

function phaseIndex(phase: Phase) {
  if (phase === "idea") return 1;
  if (phase === "example") return 2;
  if (phase === "budget") return 3;
  if (phase === "whatsapp") return 4;
  return 5;
}

export function IntakeChat({
  locale,
  title,
}: {
  locale: Locale;
  title: string;
}) {
  const t = intakeCopy[locale];
  const siteCopy = copy[locale];
  const [phase, setPhase] = useState<Phase>("idea");
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: "bot", text: t.prompts.idea },
  ]);
  const [pending, setPending] = useState("");
  const [dialCode, setDialCode] = useState(defaultDialCode);
  const [busy] = useState(false);
  const [error, setError] = useState("");
  const [showExplore, setShowExplore] = useState(false);
  const nextId = useRef(2);
  const busyRef = useRef(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const replyTimer = useRef<number | null>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const holdKeyboard = useRef(false);

  const finished = phase === "done";
  const onBudgetStep = phase === "budget";
  const onPhoneStep = phase === "whatsapp";
  const onExtraStep = phase === "extra";
  const step = finished ? 5 : phaseIndex(phase);

  useLayoutEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    thread.scrollTop = thread.scrollHeight;
  }, [messages, phase]);

  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 639px)");
    if (!narrow.matches) return;
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    let frame = 0;
    let top = -1;
    let height = -1;
    // One write per real change. Typing must not restyle the page.
    const pin = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nextTop = Math.round(viewport.offsetTop);
        const nextHeight = Math.round(viewport.height);
        if (nextTop === top && nextHeight === height) return;
        top = nextTop;
        height = nextHeight;
        root.style.setProperty("--vv-top", `${nextTop}px`);
        root.style.setProperty("--vv-height", `${nextHeight}px`);
        const thread = threadRef.current;
        if (thread) thread.scrollTop = thread.scrollHeight;
      });
    };
    pin();
    viewport.addEventListener("resize", pin);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", pin);
      root.style.removeProperty("--vv-top");
      root.style.removeProperty("--vv-height");
    };
  }, []);

  useEffect(() => {
    if (finished || busy) return;
    const opts = { preventScroll: true } as const;
    const narrow = window.matchMedia("(max-width: 639px)").matches;
    if (narrow) {
      if (phase !== "whatsapp") return;
      phoneRef.current?.focus(opts);
      return;
    }
    if (phase === "whatsapp") phoneRef.current?.focus(opts);
    else textRef.current?.focus(opts);
  }, [phase, busy, finished]);

  function push(role: Message["role"], text: string) {
    const id = nextId.current;
    nextId.current += 1;
    setMessages((current) => [...current, { id, role, text }]);
  }

  function ask(next: Phase, prompt: string) {
    setPending("");
    setError("");
    if (replyTimer.current) window.clearTimeout(replyTimer.current);
    const beat = window.matchMedia("(max-width: 639px)").matches ? 360 : 180;
    replyTimer.current = window.setTimeout(() => {
      replyTimer.current = null;
      setPhase(next);
      push("bot", prompt);
    }, beat);
  }

  function finish(nextDraft: Draft) {
    setPhase("done");
    push("bot", t.done);
    window.setTimeout(() => push("bot", t.doneNext), 520);
    window.setTimeout(() => {
      push("bot", t.doneExplore);
      setShowExplore(true);
    }, 1040);

    const body = JSON.stringify({
      idea: nextDraft.idea,
      example: nextDraft.example,
      extra: nextDraft.extra,
      budget: nextDraft.budget,
      phone: nextDraft.phone,
      locale,
    });

    void fetch("/api/intake/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {
      void fetch("/api/intake/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        keepalive: true,
      }).catch(() => undefined);
    });
  }

  function onIdea() {
    if (busyRef.current || replyTimer.current) return;
    const value = pending.trim();
    if (!value) return;
    setDraft((d) => ({ ...d, idea: value }));
    push("user", value);
    ask("example", t.prompts.example);
  }

  function onExample(value: string, label: string) {
    if (busyRef.current || replyTimer.current) return;
    setDraft((d) => ({ ...d, example: value }));
    push("user", label);
    ask("budget", t.prompts.budget);
  }

  function onBudget(value: string) {
    if (busyRef.current || replyTimer.current) return;
    const budget = value.trim();
    if (!budget) return;
    setDraft((d) => ({ ...d, budget }));
    push("user", budget);
    ask("whatsapp", t.prompts.whatsapp);
  }

  function onPhone() {
    if (busyRef.current || replyTimer.current) return;
    const local = pending.trim();
    const phone = composePhone(dialCode, local);
    if (!local || local.replace(/\D/g, "").length < 6) return;
    if (!draft.budget || !draft.idea) return;
    setError("");
    setDraft((d) => ({ ...d, phone }));
    push("user", phone);
    ask("extra", t.prompts.extra);
  }

  function onExtra(value: string, label: string) {
    if (busyRef.current || replyTimer.current) return;
    if (!draft.phone || !draft.budget || !draft.idea) return;
    busyRef.current = true;
    setError("");
    const nextDraft = { ...draft, extra: value };
    setDraft(nextDraft);
    push("user", label);
    setPending("");
    finish(nextDraft);
    busyRef.current = false;
  }

  function advance() {
    if (busyRef.current || finished) return;
    if (phase === "idea") onIdea();
    else if (phase === "example") {
      const value = pending.trim();
      onExample(value, value || t.skipReply);
    } else if (phase === "budget") onBudget(pending);
    else if (phase === "whatsapp") onPhone();
    else if (phase === "extra") {
      const value = pending.trim();
      onExtra(value, value || t.skipExtraReply);
    }
  }

  function onComposer(event: FormEvent) {
    event.preventDefault();
    advance();
  }

  function keepField(field: HTMLTextAreaElement | HTMLInputElement) {
    holdKeyboard.current = true;
    const back = () => {
      if (!holdKeyboard.current || !field.isConnected) return;
      field.focus({ preventScroll: true });
    };
    requestAnimationFrame(back);
    window.setTimeout(back, 120);
    window.setTimeout(() => {
      back();
      holdKeyboard.current = false;
    }, 320);
  }

  function onFieldBlur(
    event: FocusEvent<HTMLTextAreaElement | HTMLInputElement>,
  ) {
    if (!holdKeyboard.current) return;
    const field = event.currentTarget;
    window.setTimeout(() => {
      if (holdKeyboard.current && field.isConnected)
        field.focus({ preventScroll: true });
    }, 0);
  }

  function onKey(event: KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    const field = event.currentTarget;
    advance();
    keepField(field);
  }

  const placeholder =
    phase === "whatsapp"
      ? t.placeholders.whatsapp
      : phase === "extra"
        ? t.placeholders.extra
        : phase === "example"
          ? t.placeholders.example
          : phase === "budget"
            ? t.placeholders.budget
            : t.placeholders.idea;

  const canContinue =
    phase === "example" ||
    phase === "extra" ||
    (onPhoneStep
      ? pending.replace(/\D/g, "").length >= 6
      : Boolean(pending.trim()));

  return (
    <div
      className="intake-chat"
      style={{ ["--intake-step" as string]: step }}
      aria-label={locale === "ar" ? "بدء المشروع" : "Start a project"}
    >
      <div
        className="intake-flight"
        aria-live="polite"
        aria-label={t.progress(step)}
      >
        <div className="intake-flight-rail" aria-hidden="true" />
        <div className="intake-flight-stations" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              className={`intake-flight-station${n < step ? " is-done" : n === step ? " is-current" : ""}`}
            />
          ))}
        </div>
        <span className="intake-flight-plane" aria-hidden="true">
          <Mark className="intake-flight-mark" />
        </span>
      </div>

      <div className="intake-main">
        <h1 className="contact-soft-title">{title}</h1>

        <div className="intake-thread" ref={threadRef} aria-live="polite">
          <div className="intake-thread-inner">
            {messages.map((message) => (
              <Bubble
                key={message.id}
                role={message.role}
                text={message.text}
              />
            ))}
          </div>
        </div>

        {finished && showExplore ? (
          <div
            className="intake-quick-replies intake-explore"
            role="group"
            aria-label={t.doneExplore}
          >
            {(
              [
                ["services", t.explore.services],
                ["work", t.explore.work],
                ["about", t.explore.about],
              ] as const
            ).map(([path, label]) => (
              <a
                key={path}
                className="intake-chip"
                href={pathFor(locale, path)}
              >
                {label}
              </a>
            ))}
          </div>
        ) : finished ? null : (
          <form className="intake-composer" onSubmit={onComposer}>
            {phase === "example" ? (
              <div
                className="intake-quick-replies"
                role="group"
                aria-label={t.skip}
              >
                <button
                  type="button"
                  className="intake-chip"
                  disabled={busy}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => onExample("", t.skipReply)}
                >
                  {t.skip}
                </button>
              </div>
            ) : null}

            {onExtraStep ? (
              <div
                className="intake-quick-replies"
                role="group"
                aria-label={t.skipExtra}
              >
                <button
                  type="button"
                  className="intake-chip"
                  disabled={busy}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => onExtra("", t.skipExtraReply)}
                >
                  {t.skipExtra}
                </button>
              </div>
            ) : null}

            {onBudgetStep ? (
              <div
                className="intake-quick-replies"
                role="group"
                aria-label={t.prompts.budget}
              >
                {budgetOptions.map((option) => {
                  const label = locale === "ar" ? option.ar : option.en;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className="intake-chip"
                      disabled={busy}
                      onPointerDown={(event) => event.preventDefault()}
                      onClick={() => onBudget(label)}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div
              className={`intake-field-slot${phase === "idea" || phase === "extra" ? "" : " is-short"}`}
            >
              {onPhoneStep ? (
                <div className="intake-phone">
                  <DialPicker
                    value={dialCode}
                    locale={locale}
                    label={t.dialCode}
                    searchLabel={t.dialSearch}
                    emptyLabel={t.dialEmpty}
                    disabled={busy}
                    onChange={setDialCode}
                  />
                  <input
                    ref={phoneRef}
                    className="intake-field intake-phone-local"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    enterKeyHint="enter"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={16}
                    value={pending}
                    placeholder={placeholder}
                    disabled={busy}
                    aria-label={t.prompts.whatsapp}
                    onChange={(event) => setPending(event.target.value)}
                    onKeyDown={onKey}
                    onBlur={onFieldBlur}
                    required
                  />
                </div>
              ) : (
                <textarea
                  ref={textRef}
                  className="intake-field"
                  rows={phase === "idea" || phase === "extra" ? 3 : 1}
                  maxLength={
                    phase === "budget" ? 80 : phase === "example" ? 500 : 1500
                  }
                  value={pending}
                  placeholder={placeholder}
                  enterKeyHint="enter"
                  inputMode={phase === "budget" ? "decimal" : "text"}
                  autoComplete="off"
                  autoCapitalize={phase === "budget" ? "off" : "sentences"}
                  autoCorrect="off"
                  spellCheck={phase === "idea" || phase === "extra"}
                  disabled={busy}
                  aria-label={
                    phase === "example"
                      ? t.prompts.example
                      : phase === "budget"
                        ? t.prompts.budget
                        : phase === "extra"
                          ? t.prompts.extra
                          : t.prompts.idea
                  }
                  onChange={(event) => setPending(event.target.value)}
                  onKeyDown={onKey}
                  onBlur={onFieldBlur}
                  required={phase === "idea"}
                />
              )}
            </div>

            <div className="intake-actions">
              <a
                className="contact-direct"
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{siteCopy.contactDirect}</span>
                <WhatsAppIcon />
              </a>
              <button
                className="button"
                type="submit"
                disabled={busy || !canContinue}
              >
                {phase === "extra" ? t.submit : t.continue}
              </button>
            </div>
          </form>
        )}

        {error ? (
          <p className="intake-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <noscript>
        <p>
          {locale === "ar" ? "لإرسال فكرتك،" : "To share your idea,"}{" "}
          <a href={whatsappLink()}>
            {locale === "ar"
              ? "تواصل معنا عبر واتساب"
              : "contact us on WhatsApp"}
          </a>
          .
        </p>
      </noscript>
    </div>
  );
}
