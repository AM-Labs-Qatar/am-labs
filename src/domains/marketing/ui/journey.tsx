import { copy, type Locale } from "@/domains/marketing/content/site";

export function Journey({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <section
      className="section process-section"
      aria-labelledby="process-title"
    >
      <div className="container process-grid">
        <div className="process-heading">
          <p className="eyebrow">{t.processLabel}</p>
          <h2 id="process-title">{t.processTitle}</h2>
          <p className="section-description">{t.processIntro}</p>
          <span className="process-footnote">
            {locale === "en"
              ? "Your idea, in good hands."
              : "فكرتك في أيدٍ تهتم بها."}
          </span>
        </div>
        <div className="journey">
          <div className="journey-track" aria-hidden="true" />
          <svg className="journey-plane" viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="23" fill="var(--paper)" />
            <path d="m12 14 27 9-27 12 7-12-7-9Z" fill="var(--accent)" />
            <path d="m19 23 20 0" stroke="var(--paper)" strokeWidth="1.2" />
          </svg>
          <ol>
            {t.process.map((step, i) => (
              <li key={step.title}>
                <span className="step-number" aria-hidden="true">
                  0{i + 1}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
