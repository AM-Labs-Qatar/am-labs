"use client";

import { useState, type FormEvent } from "react";
import { site, type Locale } from "@/content/site";
import { Icon } from "./icons";

export function ContactForm({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const [status, setStatus] = useState("");
  const [brief, setBrief] = useState("");
  const labels = ar
    ? {
        name: "اسمك",
        business: "اسم مشروعك (اختياري)",
        email: "بريدك الإلكتروني",
        need: "بماذا تفكر؟",
        message: "حدثنا قليلاً",
        placeholder: "ماذا يفعل مشروعك، وما الذي تود تحسينه؟",
        submit: "افتح مسودة البريد",
        note: "يفتح هذا النموذج تطبيق البريد لديك مع مسودة جاهزة. راجعها وأرسلها حين ترغب. لا يرسل الموقع رسالتك أو يخزنها.",
        options: [
          "لست متأكداً بعد",
          "موقع إلكتروني",
          "تطبيق ويب",
          "تطبيق جوال",
          "شيء آخر",
        ],
        ready:
          "المسودة جاهزة. أرسلها من تطبيق البريد لديك. إذا لم يفتح التطبيق، انسخ المسودة أدناه وراسلنا مباشرة.",
        copy: "انسخ المسودة",
        copied: "تم نسخ المسودة.",
        failed: "لم يتم النسخ تلقائياً. يمكنك تحديد النص ونسخه من الحقل أدناه.",
        draft: "مسودة رسالتك",
      }
    : {
        name: "Your name",
        business: "Business name (optional)",
        email: "Your email",
        need: "What are you thinking about?",
        message: "Tell us a little",
        placeholder:
          "What does your business do, and what would you like to make better?",
        submit: "Open email draft",
        note: "This opens your email app with a draft. Review and send it when you’re ready. This website does not send or store your message.",
        options: [
          "Not sure yet",
          "A website",
          "A web app",
          "A mobile app",
          "Something else",
        ],
        ready:
          "Your draft is ready. Send it from your email app. If the app didn’t open, copy the draft below and email us directly.",
        copy: "Copy draft",
        copied: "Draft copied.",
        failed:
          "Automatic copying wasn’t available. Select and copy the text in the field below.",
        draft: "Your message draft",
      };
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const text = `${labels.name}: ${values.get("name")}\n${labels.email}: ${values.get("email")}\n${labels.business}: ${values.get("business") || ""}\n${labels.need}: ${values.get("need")}\n\n${values.get("message")}`;
    setBrief(text);
    setStatus(labels.ready);
    const subject = ar
      ? `فكرة مشروع من ${values.get("name")}`
      : `A project idea from ${values.get("name")}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  }
  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(brief);
      setStatus(labels.copied);
    } catch {
      setStatus(labels.failed);
    }
  }
  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="form-row">
        <label>
          {labels.name}
          <input name="name" autoComplete="name" required maxLength={100} />
        </label>
        <label>
          {labels.business}
          <input name="business" autoComplete="organization" maxLength={120} />
        </label>
      </div>
      <label>
        {labels.email}
        <input
          name="email"
          type="email"
          dir="ltr"
          autoComplete="email"
          required
          maxLength={200}
        />
      </label>
      <fieldset>
        <legend>{labels.need}</legend>
        <div className="choice-group">
          {labels.options.map((option, i) => (
            <label className="choice" key={option}>
              <input
                type="radio"
                name="need"
                value={option}
                defaultChecked={i === 0}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        {labels.message}
        <textarea
          name="message"
          rows={4}
          required
          maxLength={1500}
          placeholder={labels.placeholder}
        />
      </label>
      <p className="form-note" id="form-note">
        {labels.note}
      </p>
      <button className="button" type="submit" aria-describedby="form-note">
        {labels.submit}
        <Icon name="diagonal" />
      </button>
      <noscript>
        <p>
          {ar
            ? "لإرسال فكرتك، راسلنا مباشرة على"
            : "To share your idea, email us directly at"}{" "}
          <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
        <style>{`.contact-form > :not(noscript){display:none}`}</style>
      </noscript>
      <p className="form-status" role="status" aria-live="polite">
        {status}
      </p>
      {brief && (
        <div className="draft-panel">
          <label>
            {labels.draft}
            <textarea value={brief} readOnly rows={8} />
          </label>
          <button className="text-link" type="button" onClick={copyBrief}>
            {labels.copy}
            <Icon name="check" />
          </button>
          <a className="text-link" href={`mailto:${site.email}`} dir="ltr">
            {site.email}
            <Icon name="mail" />
          </a>
        </div>
      )}
    </form>
  );
}
