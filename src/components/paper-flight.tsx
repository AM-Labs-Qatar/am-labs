"use client";

import { useId } from "react";
import { PaperPlane } from "./illustrations";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
type Point = { x: number; y: number };
type Sample = Point & { length: number; angle: number };

export function PaperFlight() {
  const mask = useId().replace(/:/g, "");
  return (
    <div className="studio-flight" aria-hidden="true">
      <svg className="flight-canvas" fill="none">
        <defs>
          <mask id={mask} maskUnits="userSpaceOnUse">
            <path
              className="flight-reveal"
              fill="none"
              stroke="white"
              strokeWidth="5"
            />
          </mask>
        </defs>
        <g
          className="flight-route"
          strokeLinecap="round"
          strokeWidth="1.5"
          strokeDasharray="1 9"
        >
          <path className="flight-guide" />
          <path className="flight-trail" mask={`url(#${mask})`} />
        </g>
        <g className="flight-aircraft">
          <PaperPlane />
        </g>
      </svg>
    </div>
  );
}

// Sample a continuous curve once per layout change. Scrolling only interpolates
// cached numbers; it never measures SVG geometry or reads element layout.
function sampleCurve(points: Point[]): Sample[] {
  const samples: Sample[] = [];
  let length = 0;
  let angle = 0;
  for (let index = 0; index < points.length - 1; index++) {
    const a = points[Math.max(0, index - 1)];
    const b = points[index];
    const c = points[index + 1];
    const d = points[Math.min(points.length - 1, index + 2)];
    for (let step = index === 0 ? 0 : 1; step <= 48; step++) {
      const t = step / 48;
      const coordinate = (key: keyof Point) =>
        0.5 *
        (2 * b[key] +
          (-a[key] + c[key]) * t +
          (2 * a[key] - 5 * b[key] + 4 * c[key] - d[key]) * t * t +
          (-a[key] + 3 * b[key] - 3 * c[key] + d[key]) * t * t * t);
      const point = { x: coordinate("x"), y: coordinate("y") };
      const previous = samples.at(-1);
      if (previous) {
        length += Math.hypot(point.x - previous.x, point.y - previous.y);
        const heading =
          (Math.atan2(point.y - previous.y, point.x - previous.x) * 180) /
            Math.PI +
          34;
        // Unwrap rotations so crossing -180/180 never spins the paper around.
        angle += ((heading - angle + 540) % 360) - 180;
      }
      samples.push({ ...point, length, angle });
    }
  }
  samples[0].angle = samples[1].angle;
  return samples;
}

export function createPaperFlight(scene: HTMLElement) {
  const layer = scene.querySelector<HTMLElement>(".studio-flight")!;
  const canvas = layer.querySelector<SVGSVGElement>("svg")!;
  const aircraft = layer.querySelector<SVGGElement>(".flight-aircraft")!;
  const route = layer.querySelector<SVGGElement>(".flight-route")!;
  const paths = Array.from(route.querySelectorAll("path"));
  const reveal = layer.querySelector<SVGPathElement>(".flight-reveal")!;
  const mask = layer.querySelector<SVGMaskElement>("mask")!;
  const illustration =
    scene.querySelector<SVGSVGElement>(".paper-composition")!;
  const pin = scene.querySelector<HTMLElement>(".studio-pin")!;
  const services = scene.nextElementSibling;
  let samples: Sample[] = [];
  let total = 1;
  let initialScale = 1;
  let smallScale = 1;
  let travel = 1;
  let landingDistance = 1;
  let landing: Point = { x: 0, y: 0 };
  let height = 1;

  return {
    measure(
      width: number,
      room: number,
      header: number,
      sceneTop: number,
      distance: number,
    ) {
      const matrix = illustration.getScreenCTM();
      const heading = services?.querySelector("h2");
      if (!matrix || !heading) return;
      height = room;
      travel = distance;
      const narrow = width < 900;
      const rtl = getComputedStyle(scene).direction === "rtl";
      const x = (value: number) => (rtl ? width - value : value);
      const start = {
        x: matrix.a * 269.5 + matrix.c * 201.5 + matrix.e,
        y:
          matrix.b * 269.5 +
          matrix.d * 201.5 +
          matrix.f -
          pin.getBoundingClientRect().top,
      };
      initialScale = Math.hypot(matrix.a, matrix.b);
      smallScale = (narrow ? 48 : 94) / 331;
      const edge = narrow ? 42 : Math.max(72, (width - 1200) / 2 - 18);
      const points = narrow
        ? [
            start,
            { x: x(width - edge - 12), y: room * 0.72 },
            { x: x(width - edge), y: room * 0.24 },
            { x: x(width * 0.5), y: room * 0.15 },
            { x: x(edge), y: room * 0.26 },
            { x: x(edge), y: room * 0.76 },
            { x: x(width * 0.5), y: room * 0.9 },
            { x: x(width - edge), y: room * 0.76 },
            { x: x(width - edge), y: room * 0.36 },
          ]
        : [
            start,
            { x: x(width - edge - 30), y: room * 0.24 },
            { x: x(width * 0.65), y: room * 0.16 },
            { x: x(width * 0.27), y: room * 0.18 },
            { x: x(edge), y: room * 0.36 },
            { x: x(edge + 24), y: room * 0.72 },
            { x: x(width * 0.46), y: room * 0.86 },
            { x: x(width - edge - 30), y: room * 0.74 },
            { x: x(width - edge), y: room * 0.4 },
          ];
      samples = sampleCurve(points);
      total = samples[samples.length - 1].length;
      const path = samples
        .map(
          (point, index) =>
            `${index ? "L" : "M"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
        )
        .join(" ");
      for (const node of [...paths, reveal]) node.setAttribute("d", path);
      reveal.setAttribute("stroke-dasharray", `${total} ${total}`);
      canvas.setAttribute("viewBox", `0 0 ${width} ${room}`);
      mask.setAttribute("x", "0");
      mask.setAttribute("y", "0");
      mask.setAttribute("width", String(width));
      mask.setAttribute("height", String(room));
      const titleTop = heading.getBoundingClientRect().top + window.scrollY;
      const releaseScroll = sceneTop + travel - header;
      landing = {
        x: x(width - (narrow ? 48 : Math.max(96, (width - 1200) / 2 + 48))),
        y: room * 0.28,
      };
      // Finish just above the services heading, then scroll away with it.
      landingDistance = Math.max(
        1,
        titleTop - (narrow ? 46 : 30) - header - landing.y - releaseScroll,
      );
      scene.classList.add("has-flight");
    },
    render(raw: number, progress: number) {
      if (!samples.length) return;
      const p = clamp(progress);
      const length = p * total;
      let low = 0;
      let high = samples.length - 1;
      while (low < high) {
        const middle = Math.floor((low + high) / 2);
        if (samples[middle].length < length) low = middle + 1;
        else high = middle;
      }
      const next = samples[low];
      const previous = samples[Math.max(0, low - 1)];
      const mix = clamp(
        (length - previous.length) /
          Math.max(0.001, next.length - previous.length),
      );
      let x = previous.x + (next.x - previous.x) * mix;
      let y = previous.y + (next.y - previous.y) * mix;
      let angle =
        (previous.angle + (next.angle - previous.angle) * mix) *
        smooth(p / 0.12);
      const takeoff = smooth(p / 0.16);
      const scale = initialScale + (smallScale - initialScale) * takeoff;
      const beyond = Math.max(0, raw - 1) * travel;
      const dock = smooth(beyond / landingDistance);
      x += (landing.x - x) * dock;
      y += (landing.y - y) * dock;
      // The final pose stays at its document position as services scroll past.
      y -= Math.max(0, beyond - landingDistance);
      angle += (Math.round(angle / 360) * 360 - angle) * dock;
      aircraft.setAttribute(
        "transform",
        `translate(${x} ${y}) rotate(${angle}) scale(${scale}) translate(-269.5 -201.5)`,
      );
      reveal.setAttribute("stroke-dashoffset", String(total - length));
      route.style.opacity = String(smooth(p / 0.1) * (1 - dock));
      layer.style.visibility =
        y < -90 || y > height + 180 ? "hidden" : "visible";
    },
    hide() {
      layer.style.visibility = "hidden";
    },
    clear() {
      scene.classList.remove("has-flight");
      layer.style.visibility = "hidden";
    },
  };
}
