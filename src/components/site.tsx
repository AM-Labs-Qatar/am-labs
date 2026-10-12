import { copy, services, pathFor, site, whatsappLink, type Locale } from "@/content/site";
import { projects, type Project } from "@/content/projects";
import { Icon, Mark } from "./icons";
import { Navigation } from "./navigation";
import { Journey } from "./journey";
import { HomeStudio } from "./home-studio";
import { ContactForm } from "./contact-form";

export function Shell({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const t = copy[locale];
  return (
    <>
      <Navigation locale={locale} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <a
                className="brand"
                href={pathFor(locale)}
                aria-label={
                  locale === "ar" ? "AM Labs، الرئيسية" : "AM Labs home"
                }
              >
                <Mark />
                <span dir="ltr">
                  AM Labs<span className="brand-dot">.</span>
                </span>
              </a>
              <p>
                {t.footerLine}
                <br />
                {t.footerPlace}
              </p>
            </div>
            <nav
              aria-label={
                locale === "ar" ? "روابط التذييل" : "Footer navigation"
              }
            >
              {["services", "work", "about", "contact"].map((path, i) => (
                <a href={pathFor(locale, path)} key={path}>
                  {t.nav[i + 1]}
                </a>
              ))}
            </nav>
            <a
              className="footer-contact"
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
            >
              {locale === "ar" ? "واتساب" : "WhatsApp"} <span dir="ltr">{site.phone}</span>
              <Icon name="diagonal" />
            </a>
          </div>
          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} AM Labs. {t.rights}
            </span>
            <a href={pathFor(locale, "privacy")}>{t.privacy}</a>
            <span className="footer-detail">
              {locale === "en"
                ? "Made with care, in Qatar."
                : "صنع بعناية، في قطر."}
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}

export function CTA({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <section className="section cta-section">
      <div className="container cta-grid">
        <div>
          <p className="eyebrow">{t.ctaLabel}</p>
          <h2>{t.ctaTitle}</h2>
        </div>
        <div className="cta-content">
          <p>{t.ctaBody}</p>
          <a className="button" href={pathFor(locale, "contact")}>
            {t.primary}
            <Icon name="diagonal" />
          </a>
          <a
            className="quiet-contact"
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.whatsappCta} · <span dir="ltr">{site.phone}</span>
          </a>
        </div>
        <Mark className="cta-mark" />
      </div>
    </section>
  );
}

function SectionHeading({
  label,
  title,
  description,
  id,
}: {
  label: string;
  title: string;
  description?: string;
  id?: string;
}) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{label}</p>
      <h2 id={id}>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}

function ClientHall({ locale }: { locale: Locale }) {
  return (
    <div className="client-hall">
      {projects.map((project) => (
        <a
          key={project.slug}
          className="client-cell"
          href={pathFor(locale, `work/${project.slug}`)}
        >
          <span className={`client-frame is-${project.slug}`} dir="ltr">
            <img
              src={project.logo.src}
              alt={project.logo.alt[locale]}
              width={project.logo.width}
              height={project.logo.height}
            />
          </span>
          <span className="client-meta">
            <strong dir="ltr">{project.name}</strong>
            <span>{project.discipline[locale]}</span>
          </span>
        </a>
      ))}
    </div>
  );
}

function WorkVisual({
  project,
  locale,
  priority = false,
}: {
  project: Project;
  locale: Locale;
  priority?: boolean;
}) {
  if (project.cover === "poster") {
    return (
      <div className="brand-stage brand-stage-sushinaa">
        <img
          src={project.poster.src}
          alt={project.poster.alt[locale]}
          width={project.poster.width}
          height={project.poster.height}
        />
      </div>
    );
  }
  return (
    <img
      className="work-shot"
      src={project.poster.src}
      alt={project.poster.alt[locale]}
      width={project.poster.width}
      height={project.poster.height}
      loading={priority ? undefined : "lazy"}
    />
  );
}

export function ProjectCard({
  project,
  locale,
}: {
  project: Project;
  locale: Locale;
}) {
  const t = copy[locale];
  return (
    <article className="project-card">
      <a
        className="project-card-link"
        href={pathFor(locale, `work/${project.slug}`)}
      >
        <div className={`project-cover is-${project.cover}`}>
          <WorkVisual project={project} locale={locale} />
          <span className="cover-status">{project.discipline[locale]}</span>
          <span className="cover-arrow">
            <Icon name="diagonal" />
          </span>
        </div>
        <div className="project-caption">
          <h3 dir="ltr">{project.name}</h3>
          <span>
            {t.projectLink}
            <Icon name="arrow" />
          </span>
        </div>
      </a>
      <p className="project-summary">{project.summary[locale]}</p>
    </article>
  );
}

function ProjectGrid({ locale }: { locale: Locale }) {
  return (
    <div className="project-grid">
      {projects.map((project) => (
        <ProjectCard key={project.slug} project={project} locale={locale} />
      ))}
    </div>
  );
}

function Testimonials({ locale }: { locale: Locale }) {
  const approved = projects.filter(
    (project) =>
      project.testimonial?.approved &&
      project.testimonial.quote.en &&
      project.testimonial.quote.ar,
  );
  if (!approved.length) return null;
  return (
    <section
      className="section container"
      aria-label={locale === "en" ? "In our clients’ words" : "بكلمات عملائنا"}
    >
      <div className="testimonial-grid">
        {approved.map((project) => {
          const quote = project.testimonial!;
          return (
            <figure className="testimonial" key={project.slug}>
              <blockquote>
                <p>“{quote.quote[locale]}”</p>
              </blockquote>
              <figcaption>
                {quote.name}
                <span>
                  {quote.role[locale]} · {project.name}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}

function FAQ({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <section className="section container faq-grid">
      <SectionHeading label={t.faqLabel} title={t.faqTitle} />
      <div className="faq-list">
        {t.faqs.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Icon name="plus" />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function HomePage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <>
      <HomeStudio locale={locale} />
      <section className="section container service-section">
        <div className="section-heading-row">
          <SectionHeading
            label={t.servicesLabel}
            title={t.servicesTitle}
            description={t.servicesIntro}
          />
          <a className="text-link" href={pathFor(locale, "services")}>
            {t.servicesLink}
            <Icon name="arrow" />
          </a>
        </div>
        <div className="service-list">
          {services[locale].map((service) => (
            <a
              className="service-row"
              key={service.id}
              href={`${pathFor(locale, "services")}#${service.id}`}
            >
              <span className="service-number">{service.number}</span>
              <span className="service-icon">
                <Icon name={service.icon} />
              </span>
              <h3>{service.title}</h3>
              <p>{service.short}</p>
              <Icon name="diagonal" className="service-arrow" />
            </a>
          ))}
        </div>
      </section>
      <Testimonials locale={locale} />
      <section className="section about-teaser container">
        <div className="about-art" aria-hidden="true">
          <Mark />
          <span>Care is in the details.</span>
          <span lang="ar" dir="rtl">
            العناية في التفاصيل.
          </span>
        </div>
        <div>
          <SectionHeading
            label={t.aboutLabel}
            title={t.aboutTitle}
            description={t.aboutIntro}
          />
          <a className="text-link" href={pathFor(locale, "about")}>
            {t.aboutLink}
            <Icon name="arrow" />
          </a>
        </div>
      </section>
      <FAQ locale={locale} />
      <CTA locale={locale} />
    </>
  );
}

function PageIntro({
  label,
  title,
  intro,
}: {
  label: string;
  title: string;
  intro: string;
}) {
  return (
    <section className="page-intro container">
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
      <p>{intro}</p>
    </section>
  );
}

export function ServicesPage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <>
      <PageIntro
        label={t.servicePageLabel}
        title={t.servicePageTitle}
        intro={t.servicePageIntro}
      />
      <div className="container service-details">
        {services[locale].map((service) => (
          <section className="service-detail" id={service.id} key={service.id}>
            <div className="service-detail-heading">
              <span className="eyebrow">
                {service.number} / <Icon name={service.icon} />
              </span>
              <h2>{service.title}</h2>
              <p>{service.detail}</p>
              <a className="text-link" href={pathFor(locale, "contact")}>
                {t.primary}
                <Icon name="arrow" />
              </a>
            </div>
            <div className="service-includes">
              <p className="eyebrow">{t.includes}</p>
              <ul>
                {service.items.map((item) => (
                  <li key={item}>
                    <Icon name="check" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}
      </div>
      <Journey locale={locale} />
      <FAQ locale={locale} />
      <CTA locale={locale} />
    </>
  );
}

export function WorkPage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <>
      <PageIntro label={t.workLabel} title={t.workTitle} intro={t.workIntro} />
      <section className="container work-page-grid" aria-label={t.workLabel}>
        <ProjectGrid locale={locale} />
      </section>
      <Testimonials locale={locale} />
      <CTA locale={locale} />
    </>
  );
}

export function AboutPage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <>
      <PageIntro
        label={t.aboutLabel}
        title={t.aboutPageTitle}
        intro={t.aboutPageIntro}
      />
      <section className="container about-story">
        <div className="about-art" aria-hidden="true">
          <Mark />
          <span>Care is in the details.</span>
          <span lang="ar" dir="rtl">
            العناية في التفاصيل.
          </span>
        </div>
        <div className="prose">
          <p>{t.aboutStory}</p>
          <p>{t.aboutStory2}</p>
          <a className="text-link" href={pathFor(locale, "work")}>
            {t.workLink}
            <Icon name="arrow" />
          </a>
        </div>
      </section>
      <section
        className="section container values-grid"
        aria-label={locale === "en" ? "What matters to us" : "ما يهمنا"}
      >
        {t.values.map(([title, body], i) => (
          <article key={title}>
            <span className="eyebrow">0{i + 1}</span>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </section>
      <section className="section container">
        <ClientHall locale={locale} />
      </section>
      <CTA locale={locale} />
    </>
  );
}

export function ContactPage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <>
      <PageIntro
        label={t.contactLabel}
        title={t.contactTitle}
        intro={t.contactIntro}
      />
      <section className="container contact-grid" aria-label={t.contactLabel}>
        <ContactForm locale={locale} />
        <aside className="contact-aside">
          <p className="eyebrow">{t.whatsappLabel}</p>
          <a
            href={whatsappLink()}
            className="contact-whatsapp"
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
          >
            {site.phone}
            <Icon name="diagonal" />
          </a>
          <a
            className="text-link"
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.whatsappCta}
            <Icon name="diagonal" />
          </a>
          <div className="next-steps">
            <h2>{t.contactNext}</h2>
            <ol>
              {t.contactSteps.map((step, i) => (
                <li key={step}>
                  <span>0{i + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
            <p>{t.contactNote}</p>
          </div>
          <span className="contact-location">
            <span className="location-dot" />
            {locale === "en"
              ? "Based in Qatar · English & Arabic"
              : "مقرنا قطر · العربية والإنجليزية"}
          </span>
        </aside>
      </section>
    </>
  );
}

export function CasePage({
  locale,
  project,
}: {
  locale: Locale;
  project: Project;
}) {
  const t = copy[locale];
  const pending = !project.summary[locale];
  return (
    <>
      <section className="container case-intro">
        <a className="text-link back-link" href={pathFor(locale, "work")}>
          <Icon name="arrow" />
          {t.caseBack}
        </a>
        <p className="eyebrow">
          {t.caseLabel} / {pending ? t.preview : project.name}
        </p>
        <h1 dir="ltr">{project.name}</h1>
        <p>{project.summary[locale] || t.storyPendingBody}</p>
      </section>
      <div className={`container case-cover is-${project.cover}`}>
        <WorkVisual project={project} locale={locale} priority />
      </div>
      <section className="container section case-details">
        {pending && (
          <div className="case-notice">
            <span className="status-dot" />
            <p>{t.storyPending}</p>
          </div>
        )}
        <div className="case-fields">
          {[project.brief, project.solution, project.outcome].map(
            (field, i) =>
              field[locale] ? (
                <div key={t.caseFields[i]}>
                  <h2>{t.caseFields[i]}</h2>
                  <p>{field[locale]}</p>
                </div>
              ) : null,
          )}
        </div>
        {project.images.length > 0 && (
          <div className="case-gallery">
            {project.images.map((img) => (
              <figure className={`case-piece is-${img.frame}`} key={img.src}>
                <img
                  src={img.src}
                  alt={img.alt[locale]}
                  loading="lazy"
                  width={img.width}
                  height={img.height}
                />
              </figure>
            ))}
          </div>
        )}
        {project.testimonial?.approved &&
          project.testimonial.quote.en &&
          project.testimonial.quote.ar && (
            <figure className="testimonial">
              <blockquote>
                <p>“{project.testimonial.quote[locale]}”</p>
              </blockquote>
              <figcaption>
                {project.testimonial.name}
                <span>{project.testimonial.role[locale]}</span>
              </figcaption>
            </figure>
          )}
      </section>
      <CTA locale={locale} />
    </>
  );
}

export function PrivacyPage({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  return (
    <>
      <PageIntro
        label={ar ? "الخصوصية" : "Privacy"}
        title={ar ? "بكل وضوح." : "Keeping it simple."}
        intro={
          ar
            ? "ما يحدث لمعلوماتك عند استخدام هذا الموقع."
            : "What happens to your information when you use this website."
        }
      />
      <div className="container privacy-content prose">
        <h2>
          {ar
            ? "رسالتك تبقى لديك حتى ترسلها"
            : "Your message stays with you until you send it"}
        </h2>
        <p>
          {ar
            ? "يجهز نموذج التواصل رسالة في واتساب لديك. لا يخزن الموقع حقول النموذج ولا يرسلها إلى خادم. عندما ترسل الرسالة، نتلقى المعلومات التي اخترت مشاركتها ونستخدمها للرد على استفسارك ومناقشة مشروعك."
            : "The contact form prepares a message in your own WhatsApp. The website does not store form fields or submit them to a server. When you send the message, we receive the information you choose to share and use it to answer your enquiry and discuss your project."}
        </p>
        <h2>{ar ? "ملفات الارتباط والتحليلات" : "Cookies and analytics"}</h2>
        <p>
          {ar
            ? "لا يضيف هذا الموقع ملفات ارتباط للتتبع أو أدوات تحليل. تتم استضافة الخطوط محلياً. قد يعالج مزود الاستضافة بيانات الطلبات المعتادة، مثل عنوان الإنترنت ووقت الطلب، لتقديم الموقع وحمايته."
            : "This website does not add tracking cookies or analytics tools. Fonts are hosted locally. The hosting provider may process standard request information, such as IP addresses and request times, to deliver and protect the website."}
        </p>
        <h2>
          {ar ? "التواصل بخصوص معلوماتك" : "Questions about your information"}
        </h2>
        <p>
          {ar
            ? "للاستفسار عن المعلومات التي شاركتها معنا أو لطلب حذفها، راسلنا عبر واتساب على"
            : "To ask about information you have shared with us or request its deletion, message us on WhatsApp at"}{" "}
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" dir="ltr">
            {site.phone}
          </a>
          .
        </p>
      </div>
    </>
  );
}
