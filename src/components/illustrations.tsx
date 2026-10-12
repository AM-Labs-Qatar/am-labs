import type { Locale } from "@/content/site";

export function HeroArt({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  return (
    <div
      className="hero-art"
      role="img"
      aria-label={
        ar
          ? "ورقة مطوية على شكل طائرة، من الفكرة إلى التنفيذ"
          : "A folded paper plane, from a first idea to something real"
      }
    >
      <span className="art-index" aria-hidden="true">
        AM / 01
      </span>
      <span className="art-top-label">
        {ar ? "كل شيء يبدأ بفكرة" : "It starts with an idea"}
      </span>
      <svg
        className="paper-composition"
        viewBox="0 0 520 470"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M70 345c-29 55 41 64 85 17 50-53 4-108-40-68-52 48 58 121 177 18 54-46 100-67 142-60"
          stroke="#C7C0B8"
          strokeWidth="1.3"
          strokeDasharray="3 7"
        />
        <circle cx="74" cy="342" r="4" fill="#753C50" />
        <path
          d="m104 166 331-76-183 223-30-89-118-58Z"
          fill="#E4DCD6"
          transform="translate(1 9)"
          opacity=".45"
        />
        <path d="m104 166 331-76-213 134-118-58Z" fill="#FFFFFF" />
        <path d="m222 224 213-134-183 223-30-89Z" fill="#E9E4DD" />
        <path d="m222 224 213-134-196 159-17 49v-74Z" fill="#B5A79F" />
        <path d="m239 249 13 64-30-15 17-49Z" fill="#CFC2B9" />
        <path d="m104 166 331-76-183 223" stroke="#D6CFC5" strokeWidth=".8" />
        <path
          d="m300 143 54-17"
          stroke="#753C50"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M441 343v22m-11-11h22" stroke="#B7ACA1" />
      </svg>
      <div className="art-bottom">
        <span className="art-caption">
          {ar ? (
            <>
              فكرة صغيرة.
              <br />
              وبداية لشيء جميل.
            </>
          ) : (
            <>
              A little idea.
              <br />A lovely place to begin.
            </>
          )}
        </span>
        <span className="art-stamp" aria-hidden="true">
          <svg viewBox="0 0 40 40" fill="none">
            <path d="M9 30 20 9l11 21-11-6-11 6Z" stroke="currentColor" />
            <path d="m20 9 0 15" stroke="currentColor" />
          </svg>
        </span>
      </div>
    </div>
  );
}

export function ProjectArt({
  kind,
}: {
  kind: "icacon" | "sushinaa" | "giggles";
}) {
  return (
    <div className={`project-art project-art-${kind}`} aria-hidden="true">
      {kind === "icacon" && (
        <>
          <div className="conference-lines">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="conference-type">
            <span>ICACON</span>
            <strong>
              2026<span>↗</span>
            </strong>
          </div>
          <span className="cover-corner">01 / AM Labs</span>
        </>
      )}
      {kind === "sushinaa" && (
        <>
          <svg className="sushi-art" viewBox="0 0 320 220" fill="none">
            <ellipse cx="160" cy="121" rx="111" ry="73" stroke="#C2B5AC" />
            <ellipse cx="160" cy="121" rx="96" ry="58" stroke="#C2B5AC" />
            <path
              d="m66 36 204 142M59 48l204 142"
              stroke="#753C50"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <rect
              x="113"
              y="83"
              width="81"
              height="57"
              rx="25"
              fill="#FAF9F6"
              transform="rotate(-15 153 111)"
            />
            <path
              d="M124 92c18-14 40-13 57-3l6 28c-22-10-41-9-58 4l-5-29Z"
              fill="#753C50"
            />
            <path d="m146 86 7 29m9-31 7 30" stroke="#F0EEE9" strokeWidth="2" />
          </svg>
          <span className="sushi-type">sushinaa</span>
          <span className="cover-corner">02 / AM Labs</span>
        </>
      )}
      {kind === "giggles" && (
        <>
          <svg className="giggles-art" viewBox="0 0 300 240" fill="none">
            <rect x="72" y="35" width="94" height="94" rx="47" fill="#D2C0C5" />
            <rect
              x="151"
              y="94"
              width="82"
              height="82"
              rx="16"
              fill="#753C50"
              transform="rotate(12 192 135)"
            />
            <path d="m61 179 55-78 53 78H61Z" fill="#CFCAC0" />
            <path
              d="M101 78c9 18 30 18 39 0"
              stroke="#753C50"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          <span className="giggles-type">
            Giggles Lab<span>●</span>
          </span>
          <span className="cover-corner">03 / AM Labs</span>
        </>
      )}
    </div>
  );
}
