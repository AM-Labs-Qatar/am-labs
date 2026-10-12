"use client";

import { useState, type FormEvent } from "react";
import { site, whatsappLink, type Locale } from "@/content/site";
import { Icon } from "./icons";

export function ContactForm({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const [status, setStatus] = useState("");
  const labels = ar
    ? {
        name: "اسمك",
        business: "اسم مشروعك (اختياري)",
        need: "بماذا تفكر؟",
        message: "حدثنا قليلاً",
        placeholder: "ماذا يفعل مشروعك، وما الذي تود تحسينه؟",
        submit: "أرسل عبر واتساب",
        note: "يفتح هذا النموذج واتساب مع رسالة جاهزة. راجعها وأرسلها حين ترغب. لا يرسل الموقع رسالتك أو يخزنها.",
        options: [
          "لست متأكداً بعد",
          "موقع إلكتروني",
          "تطبيق ويب",
          "تطبيق جوال",
          "شيء آخر",
        ],
        ready: "فتحنا واتساب مع رسالتك. إذا لم يفتح، راسلنا مباشرة على",
      }
    : {
        name: "Your name",
        business: "Business name (optional)",
        need: "What are you thinking about?",
        message: "Tell us a little",
        placeholder:
          "What does your business do, and what would you like to make better?",
        submit: "Send on WhatsApp",
        note: "This opens WhatsApp with your message ready. Review and send it when you’re ready. This website does not send or store your message.",
        options: [
          "Not sure yet",
          "A website",
          "A web app",
          "A mobile app",
          "Something else",
        ],
        ready: "WhatsApp should now be open with your message. If it didn’t open, message us directly at",
      };
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const text = `${labels.name}: ${values.get("name")}\n${labels.business}: ${values.get("business") || ""}\n${labels.need}: ${values.get("need")}\n\n${values.get("message")}`;
    setStatus(labels.ready);
    window.open(whatsappLink(text), "_blank", "noopener");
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
            ? "لإرسال فكرتك، راسلنا عبر واتساب على"
            : "To share your idea, message us on WhatsApp at"}{" "}
          <a href={whatsappLink()} dir="ltr">
            {site.phone}
          </a>
          .
        </p>
        <style>{`.contact-form > :not(noscript){display:none}`}</style>
      </noscript>
      <p className="form-status" role="status" aria-live="polite">
        {status && (
          <>
            {status}{" "}
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" dir="ltr">
              {site.phone}
            </a>
          </>
        )}
      </p>
    </form>
  );
}
