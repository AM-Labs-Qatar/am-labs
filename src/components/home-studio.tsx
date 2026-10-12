"use client";

import { useEffect, useRef } from "react";
import { copy, pathFor, type Locale } from "@/content/site";
import { projects } from "@/content/projects";
import { HeroArt } from "./illustrations";
import { Icon } from "./icons";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const span = (progress: number, start: number, end: number) =>
  clamp((progress - start) / (end - start));
// Smoothstep over a 0..1 input: eases in and out with no velocity jump.
const ease = (t: number) => t * t * (3 - 2 * t);

// Clear path handoff, in units of one step (focus moves 1 per step).
const STEP_HOLD = 0.1; // each side of a step's slot where it sits fully settled
const STEP_IN_FROM = 0.22; // incoming step starts to show this far into a handoff
const STEP_IN_FULL = 0.72; // ...and is fully opaque here, well before it lands
const STEP_OUT_BY = 0.42; // outgoing step is gone here (incoming is just past 30%)
const STEP_IN_SCALE = 0.78; // incoming card starts this small, deep at the back (~0.85 when it shows)
const STEP_IN_DROP = 48; // px below rest the incoming card starts
const STEP_OUT_RISE = 56; // px the outgoing card lifts away
const STEP_OUT_SCALE = 0.96; // outgoing card recedes slightly, never past rest size

export function HomeStudio({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const root = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const copyBlock = useRef<HTMLDivElement>(null);
  const slab = useRef<HTMLDivElement>(null);
  const hall = useRef<HTMLElement>(null);
  const corridor = useRef<HTMLElement>(null);
  const cells = useRef<Array<HTMLAnchorElement | null>>([]);
  const steps = useRef<Array<HTMLLIElement | null>>([]);
  const captions = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = root.current;
    const space = world.current;
    const words = copyBlock.current;
    const plane = slab.current;
    const clients = hall.current;
    const path = corridor.current;
    const titles = captions.current;
    if (!scene || !space || !words || !plane || !clients || !path || !titles) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    // Wide screens use the side-by-side layout; narrow screens (phones, small
    // tablets) get a stacked version of the same pinned camera move.
    const wide = matchMedia("(min-width: 900px)");
    const pin = scene.querySelector<HTMLElement>(".studio-pin");
    const hero = scene.querySelector<HTMLElement>(".studio-hero");
    if (!pin || !hero) return;
    const cards = cells.current.filter((node): node is HTMLAnchorElement => !!node);
    const panels = steps.current.filter((node): node is HTMLLIElement => !!node);
    const mid = plane.querySelector<HTMLElement>(".sheet-mid");
    const back = plane.querySelector<HTMLElement>(".sheet-back");
    let frame = 0;
    let live = false;
    let visible = false;
    let width = 0;
    // Layout values are read only in measure(), never per scroll frame, so the
    // scroll loop does no style or layout reads.
    let top = 94;
    let sceneTop = 0;
    let travel = 1;
    let room = 1;
    let rtl = -1;
    let cardW = 0;
    let cardH = 0;
    // The scene follows a smoothed copy of the scroll progress. Raw scrollY on
    // phones arrives in uneven steps (touch momentum, coalesced events), so
    // driving transforms from it directly reads as jitter, worst on fast flicks.
    let shown = 0;
    let last = 0;

    const clear = (node: HTMLElement) => {
      node.style.transform = "";
      node.style.opacity = "";
      node.style.pointerEvents = "";
      node.style.visibility = "";
    };

    const measure = (force = false) => {
      const header = Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--header"),
      );
      top = Number.isFinite(header) ? header : 94;
      // Mobile browsers fire resize when the address bar shows or hides. Decide
      // live/static only on load and when the width changes, so the scene never
      // flips between its pinned and static layouts in the middle of a scroll.
      if (force || window.innerWidth !== width) {
        width = window.innerWidth;
        const available = window.innerHeight - top;
        // Fall back to the static layout only when the hero can't fit the pinned
        // view (e.g. a phone in landscape). On narrow screens the drawing shrinks
        // to the space left under the copy, so measure the copy plus a minimum
        // drawing height instead of the static, stacked hero.
        const fits = wide.matches
          ? hero.scrollHeight <= available + 48
          : words.scrollHeight + 220 <= available;
        live = !motion.matches && fits;
        scene.classList.toggle("is-live", live);
      }
      if (!live) {
        clear(space);
        clear(words);
        clear(plane);
        for (const sheet of plane.querySelectorAll<HTMLElement>(".sheet")) clear(sheet);
        clear(clients);
        clear(path);
        for (const node of cards) clear(node);
        for (const node of panels) clear(node);
        for (const child of titles.children) {
          if (child instanceof HTMLElement) clear(child);
        }
        return;
      }
      // The pin is 100svh tall, which stays put while the address bar moves, so
      // use it (not innerHeight) for the scroll distance and the layout.
      room = pin.clientHeight;
      sceneTop = scene.getBoundingClientRect().top + window.scrollY;
      travel = Math.max(1, scene.offsetHeight - room);
      rtl = getComputedStyle(scene).direction === "rtl" ? 1 : -1;
      cardW = cards[0]?.offsetWidth ?? 0;
      cardH = cards[0]?.offsetHeight ?? 0;
    };

    const target = () => clamp((window.scrollY + top - sceneTop) / travel);

    const update = (now: number) => {
      frame = 0;
      if (!live) return;
      const goal = target();
      // Ease toward the scroll position (time constant 120 ms, frame-rate
      // independent) and cap the speed so a fast flick can't jump chapters.
      const dt = Math.min(64, Math.max(0, now - last)) || 16.7;
      last = now;
      const ease = (goal - shown) * (1 - Math.exp(-dt / 120));
      const cap = dt * 0.0012;
      shown += Math.max(-cap, Math.min(cap, ease));
      if (Math.abs(goal - shown) < 0.0004) shown = goal;
      else frame = requestAnimationFrame(update);
      render(shown);
    };

    const render = (progress: number) => {
      const narrow = !wide.matches;
      const pass = span(progress, 0.04, 0.32);
      const arrive = span(progress, 0.3, 0.5);
      const fly = span(progress, 0.66, 1);

      const tilt = span(progress, 0.22, 0.34) * (1 - span(progress, 0.4, 0.48));
      space.style.transform = `rotateX(${12 * tilt}deg) rotateY(${rtl * -8 * tilt}deg)`;

      words.style.opacity = String(1 - span(progress, 0.14, 0.3));
      words.style.transform = `translate3d(${rtl * span(progress, 0.1, 0.32) * -14}vw, 0, ${-span(progress, 0.08, 0.32) * 380}px)`;

      plane.style.transform = `translate3d(${rtl * -1 * pass * 34}vw, 0, ${pass * 460}px) rotateX(${pass * 12}deg) rotateY(${rtl * pass * 68}deg) rotateZ(${rtl * pass * 9}deg)`;
      plane.style.opacity = String(1 - span(progress, 0.28, 0.4));
      if (mid) {
        mid.style.transform = `translate3d(${rtl * pass * 28}px, 0, ${-2 - pass * 56}px)`;
      }
      if (back) {
        back.style.transform = `translate3d(${rtl * pass * 56}px, 0, ${-4 - pass * 110}px)`;
      }

      // The clients finish leaving (0.6) as step 01 eases in (stepsIn below).
      const leave = span(progress, 0.52, 0.6);
      const clientsIn = span(progress, 0.26, 0.34) * (1 - leave);
      clients.style.visibility = clientsIn > 0.02 ? "visible" : "hidden";
      clients.style.pointerEvents = clientsIn > 0.6 ? "auto" : "none";
      // Narrow screens arrange the marks in a two-column grid. Space it from the
      // cards' real size so rows never overlap, and scale the grid down when it
      // doesn't fit the pinned view (short phones, the caption on top).
      const gap = 24;
      const rows = narrow ? Math.ceil(cards.length / 2) : 1;
      const fit = narrow
        ? Math.min(
            1,
            (room - 72) / (rows * cardH + (rows - 1) * gap),
            (width - 24) / (2 * cardW + gap),
          )
        : 1;
      const spread = narrow ? (cardW + gap) * fit : Math.min(width * 0.26, 340);
      const rise = narrow ? (cardH + gap) * fit : 0;
      cards.forEach((card, index) => {
        const local = clamp((arrive - index * 0.06) / 0.72);
        const depth = (1 - local) * -900;
        const stand = (1 - local) * 58;
        const row = Math.floor(index / 2) - (rows - 1) / 2;
        const x = narrow ? ((index % 2) - 0.5) * spread : (index - 1) * spread;
        const y = narrow ? row * rise : 0;
        // On the grid, each card rises in from its own side of the centre line.
        const lift = (1 - local) * 70 * (narrow ? Math.sign(row) || 1 : 1);
        card.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y + lift}px, ${depth}px) rotateX(${stand}deg) scale(${fit})`;
        card.style.opacity = String(clamp(clientsIn * local * 1.3));
      });

      // Step 01 eases in as the clients' last frames fade (they drop below 5% at ~0.597).
      const stepsIn = span(progress, 0.591, 0.64);
      path.style.visibility = stepsIn > 0.02 ? "visible" : "hidden";
      path.style.pointerEvents = stepsIn > 0.6 ? "auto" : "none";
      // Hold each step settled, then ease to the next: whole steps plus an
      // eased fraction that stays 0 for STEP_HOLD at both ends of a handoff.
      const raw = fly * Math.max(0, panels.length - 1);
      const whole = Math.floor(raw);
      const focus = whole + ease(span(raw - whole, STEP_HOLD, 1 - STEP_HOLD));
      for (let index = 0; index < panels.length; index++) {
        const panel = panels[index];
        const distance = index - focus;
        // Incoming steps (distance > 0) travel from small and low at the back up
        // to rest; outgoing ones lift away and fade out first, so two steps are
        // never strong at once. Opacity only supports the move.
        const shown =
          distance >= 0
            ? ease(span(1 - distance, STEP_IN_FROM, STEP_IN_FULL))
            : 1 - ease(span(-distance, 0, STEP_OUT_BY));
        const toward = Math.max(0, Math.min(1, distance)); // 1 = far back, 0 = rest
        const away = Math.max(0, Math.min(1, -distance)); // 0 = rest, 1 = gone
        const scale = 1 - toward * (1 - STEP_IN_SCALE) - away * (1 - STEP_OUT_SCALE);
        const y = toward * STEP_IN_DROP - away * STEP_OUT_RISE;
        panel.style.transform = `translate(-50%, -50%) translate3d(0, ${y}px, 0) scale(${scale})`;
        panel.style.opacity = String(shown * ease(stepsIn));
      }

      // The steps title waits for the clients title to clear (0.6), so titles never stack.
      const stepsTitle = span(progress, 0.6, 0.64);
      for (let index = 0; index < titles.children.length; index++) {
        const child = titles.children[index];
        const shown = index === 1 ? clientsIn : index === 2 ? stepsTitle : 0;
        if (child instanceof HTMLElement) child.style.opacity = String(shown);
      }
    };

    const schedule = () => {
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(update);
      }
    };
    const remeasure = (force = false) => {
      measure(force);
      cancelAnimationFrame(frame);
      frame = 0;
      if (!live) return;
      // Jump straight to the scroll position on load and resize.
      shown = target();
      render(shown);
    };
    const onResize = () => remeasure();
    const onChange = () => remeasure(true);
    // Only run the scroll loop while the scene is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && live) {
        // Entering from elsewhere on the page: start where the scroll is.
        shown = target();
        render(shown);
      }
      schedule();
    });
    observer.observe(scene);
    // After a reload the browser restores the scroll position late. Until the
    // visitor scrolls, snap to it instead of easing (which replayed the scene).
    let restoring = true;
    const userScrolled = () => (restoring = false);
    const onScroll = () => (restoring ? remeasure() : schedule());
    const onPageShow = () => {
      restoring = true;
      remeasure();
    };
    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"];
    for (const type of inputs) addEventListener(type, userScrolled, { passive: true });
    addEventListener("pageshow", onPageShow);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);
    motion.addEventListener("change", onChange);
    wide.addEventListener("change", onChange);
    remeasure(true);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("pageshow", onPageShow);
      for (const type of inputs) removeEventListener(type, userScrolled);
      removeEventListener("resize", onResize);
      motion.removeEventListener("change", onChange);
      wide.removeEventListener("change", onChange);
    };
  }, []);

  return (
    <div className="studio" ref={root}>
      <div className="studio-pin">
        <div className="studio-view">
          <div className="studio-captions" ref={captions} aria-hidden="true">
            <p>{locale === "ar" ? "كل شيء يبدأ بفكرة" : "It starts with an idea"}</p>
            <p>{t.workTitle.replace("\n", " ")}</p>
            <p>{t.processTitle.replace("\n", " ")}</p>
          </div>
          <div className="studio-world" ref={world}>
            <section className="hero container studio-hero">
              <div className="hero-copy" ref={copyBlock}>
                <p className="eyebrow">
                  <span className="location-dot" />
                  {t.location}
                </p>
                <h1>
                  {t.hero[0]}
                  <br />
                  <span>{t.hero[1]}</span>
                </h1>
                <p className="hero-description">{t.intro}</p>
                <div className="hero-actions">
                  <a className="button" href={pathFor(locale, "contact")}>
                    {t.primary}
                    <Icon name="diagonal" />
                  </a>
                  <a className="text-link" href={pathFor(locale, "work")}>
                    {t.secondary}
                    <Icon name="arrow" />
                  </a>
                </div>
                <p className="hero-note">{t.heroNote}</p>
              </div>
              <div className="hero-slab" ref={slab}>
                <span className="sheet sheet-back" aria-hidden="true" />
                <span className="sheet sheet-mid" aria-hidden="true" />
                <HeroArt locale={locale} />
              </div>
            </section>
            <section className="section work-section studio-hall" ref={hall}>
              <div className="container">
                <div className="section-heading-row">
                  <div className="section-heading">
                    <p className="eyebrow">{t.workLabel}</p>
                    <h2>{t.workTitle}</h2>
                    <p className="section-description">{t.workIntro}</p>
                  </div>
                  <a className="text-link" href={pathFor(locale, "work")}>
                    {t.workLink}
                    <Icon name="arrow" />
                  </a>
                </div>
                <div className="client-hall">
                  {projects.map((project, index) => (
                    <a
                      key={project.slug}
                      className="client-cell"
                      href={pathFor(locale, `work/${project.slug}`)}
                      ref={(node) => {
                        cells.current[index] = node;
                      }}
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
              </div>
            </section>
            <section
              className="section process-section studio-corridor"
              ref={corridor}
              aria-labelledby="process-title"
            >
              <div className="container process-grid">
                <div className="process-heading">
                  <p className="eyebrow">{t.processLabel}</p>
                  <h2 id="process-title">{t.processTitle}</h2>
                  <p className="section-description">{t.processIntro}</p>
                  <span className="process-footnote">
                    {locale === "en" ? "Your idea, in good hands." : "فكرتك في أيدٍ تهتم بها."}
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
                    {t.process.map((step, index) => (
                      <li
                        key={step.title}
                        ref={(node) => {
                          steps.current[index] = node;
                        }}
                      >
                        <span className="step-number" aria-hidden="true">
                          0{index + 1}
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
          </div>
        </div>
      </div>
    </div>
  );
}
