"use client";

import { useId } from "react";
import { PaperPlane } from "./illustrations";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
const mobileFade = Array.from({ length: 24 }, (_, index) =>
  smooth((index + 0.5) / 24),
);

type Point = { x: number; y: number };
type Sample = Point & { length: number; angle: number };
type Curve = [Point, Point, Point, Point];

// Shared with the cards: these margins belong to the flight, not the content.
export function flightLayout(width: number, room: number) {
  const narrow = width < 900;
  return {
    edge: narrow
      ? 30
      : Math.max(
          80,
          (width -
            Math.min(width * 0.26, 340) * 2 -
            Math.min(280, width * 0.24)) /
            2 -
            76,
        ),
    top: narrow ? 78 : 108,
    bottom: room - (narrow ? 48 : 64),
    contentInset: narrow ? 72 : 96,
    contentHeight: Math.max(160, room - (narrow ? 260 : 340)),
    planeWidth: narrow ? 48 : 104,
  };
}

export function PaperFlight() {
  const mask = useId().replace(/:/g, "");
  return (
    <div className="studio-flight" aria-hidden="true">
      <svg className="flight-canvas" fill="none">
        <defs>
          <mask id={mask} maskUnits="userSpaceOnUse">
            {[0.18, 0.5, 1].map((opacity) => (
              <path
                key={opacity}
                className="flight-reveal"
                fill="none"
                stroke="white"
                strokeWidth="5"
                opacity={opacity}
              />
            ))}
          </mask>
        </defs>
        <g
          className="flight-route"
          strokeLinecap="round"
          strokeWidth="1.5"
          strokeDasharray="1 9"
        >
          <path className="flight-trail" mask={`url(#${mask})`} />
          <g className="flight-mobile-tail">
            {mobileFade.map((opacity) => (
              <path
                key={opacity}
                className="flight-tail-segment"
                opacity={opacity}
              />
            ))}
          </g>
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
function sampleCurves(curves: Curve[]): Sample[] {
  const samples: Sample[] = [];
  let length = 0;
  let angle = 0;
  curves.forEach(([a, b, c, d], index) => {
    for (let step = index === 0 ? 0 : 1; step <= 48; step++) {
      const t = step / 48;
      const u = 1 - t;
      const coordinate = (key: keyof Point) =>
        u * u * u * a[key] +
        3 * u * u * t * b[key] +
        3 * u * t * t * c[key] +
        t * t * t * d[key];
      const point = { x: coordinate("x"), y: coordinate("y") };
      const previous = samples.at(-1);
      if (previous) {
        length += Math.hypot(point.x - previous.x, point.y - previous.y);
        const heading =
          (Math.atan2(point.y - previous.y, point.x - previous.x) * 180) /
            Math.PI +
          34;
        angle += ((((heading - angle + 180) % 360) + 360) % 360) - 180;
      }
      samples.push({ ...point, length, angle });
    }
  });
  samples[0].angle = samples[1].angle;
  return samples;
}

// Draw only the visible wake on mobile. Direct paths avoid SVG mask repaint
// failures in mobile browsers while preserving the desktop renderer.
function routeSlice(samples: Sample[], start: number, stop: number) {
  if (stop - start < 0.5) return "";
  const at = (distance: number) => {
    let low = 0;
    let high = samples.length - 1;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (samples[middle].length < distance) low = middle + 1;
      else high = middle;
    }
    const next = samples[low];
    const previous = samples[Math.max(0, low - 1)];
    const mix = clamp(
      (distance - previous.length) /
        Math.max(0.001, next.length - previous.length),
    );
    return {
      point: {
        x: previous.x + (next.x - previous.x) * mix,
        y: previous.y + (next.y - previous.y) * mix,
      },
      index: low,
    };
  };
  const first = at(start);
  const last = at(stop);
  return [first.point, ...samples.slice(first.index, last.index), last.point]
    .map(
      (point, index) =>
        `${index ? "L" : "M"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
    )
    .join(" ");
}

export function createPaperFlight(scene: HTMLElement) {
  const layer = scene.querySelector<HTMLElement>(".studio-flight")!;
  const canvas = layer.querySelector<SVGSVGElement>("svg")!;
  const aircraft = layer.querySelector<SVGGElement>(".flight-aircraft")!;
  const route = layer.querySelector<SVGGElement>(".flight-route")!;
  const trail = route.querySelector<SVGPathElement>(".flight-trail")!;
  const reveals = Array.from(
    layer.querySelectorAll<SVGPathElement>(".flight-reveal"),
  );
  const mask = layer.querySelector<SVGMaskElement>("mask")!;
  const mobileSegments = Array.from(
    layer.querySelectorAll<SVGPathElement>(".flight-tail-segment"),
  );
  let mobile = false;
  const illustration =
    scene.querySelector<SVGSVGElement>(".paper-composition")!;
  const pin = scene.querySelector<HTMLElement>(".studio-pin")!;
  const services = scene.nextElementSibling;
  let samples: Sample[] = [];
  let total = 1;
  let takeoffLength = 0;
  let initialScale = 1;
  let smallScale = 1;
  let travel = 1;
  let landingDistance = 1;
  let landing: Point = { x: 0, y: 0 };
  let height = 1;
  let tailLength = 240;
  let tailGap = 12;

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
      mobile = narrow;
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
      const layout = flightLayout(width, room);
      smallScale = layout.planeWidth / 331;
      const { edge } = layout;
      const cards = Array.from(
        scene.querySelectorAll<HTMLElement>(".client-cell"),
      );
      const cardHeight = Math.max(...cards.map((card) => card.offsetHeight));
      const rows = narrow ? Math.ceil(cards.length / 2) : 1;
      const gridHeight = rows * cardHeight + (rows - 1) * 24;
      const panelHeight = Math.max(
        ...Array.from(
          scene.querySelectorAll<HTMLElement>(".studio-corridor li"),
          (panel) => panel.offsetHeight,
        ),
      );
      const fittedHeight = Math.min(
        layout.contentHeight,
        Math.max(gridHeight, panelHeight),
      );
      const clearance = narrow ? 44 : 78;
      const top = Math.max(
        narrow ? 84 : 132,
        (room - fittedHeight) / 2 - clearance,
      );
      const bottom = Math.min(
        room - (narrow ? 38 : 68),
        (room + fittedHeight) / 2 + clearance,
      );
      tailLength = narrow ? 240 : 300;
      tailGap = layout.planeWidth * 0.4;
      const right = width - edge;
      const radius = narrow ? 44 : 88;
      const bend = radius * 0.55228475;
      const departureY = Math.max(
        top + radius,
        Math.min(bottom - radius, start.y),
      );
      const point = (left: number, y: number): Point => ({ x: x(left), y });
      const departure = point(right, departureY);
      // Bezier corners stay inside the reserved margin, without spline overshoot.
      const curves: Curve[] = [
        [
          start,
          { x: start.x, y: start.y + 24 },
          point(right, departureY + 32),
          departure,
        ],
        [
          departure,
          departure,
          point(right, top + radius),
          point(right, top + radius),
        ],
        [
          point(right, top + radius),
          point(right, top + radius - bend),
          point(right - radius + bend, top),
          point(right - radius, top),
        ],
        [
          point(right - radius, top),
          point(right - radius, top),
          point(edge + radius, top),
          point(edge + radius, top),
        ],
        [
          point(edge + radius, top),
          point(edge + radius - bend, top),
          point(edge, top + radius - bend),
          point(edge, top + radius),
        ],
        [
          point(edge, top + radius),
          point(edge, top + radius),
          point(edge, bottom - radius),
          point(edge, bottom - radius),
        ],
        [
          point(edge, bottom - radius),
          point(edge, bottom - radius + bend),
          point(edge + radius - bend, bottom),
          point(edge + radius, bottom),
        ],
        [
          point(edge + radius, bottom),
          point(edge + radius, bottom),
          point(right - radius, bottom),
          point(right - radius, bottom),
        ],
        [
          point(right - radius, bottom),
          point(right - radius + bend, bottom),
          point(right, bottom - radius + bend),
          point(right, bottom - radius),
        ],
        [
          point(right, bottom - radius),
          point(right, bottom - radius),
          point(right, room * 0.4),
          point(right, room * 0.4),
        ],
      ];
      samples = sampleCurves(curves);
      takeoffLength = samples[48].length;
      total = samples[samples.length - 1].length;
      const pathData = (points: Sample[]) =>
        points
          .map(
            (point, index) =>
              `${index ? "L" : "M"}${point.x.toFixed(2)} ${point.y.toFixed(2)}`,
          )
          .join(" ");
      const path = pathData(samples);
      trail.setAttribute("d", path);
      for (const reveal of reveals) reveal.setAttribute("d", path);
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
      const takeoffProgress = smooth(p / 0.22);
      const length =
        p < 0.22
          ? takeoffProgress * takeoffLength
          : takeoffLength + ((total - takeoffLength) * (p - 0.22)) / 0.78;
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
      // A short, fading wake follows the aircraft everywhere. No persistent
      // guide or completed lap remains behind the content.
      const end = Math.max(0, length - tailGap);
      const targets = mobile ? mobileSegments : reveals;
      const segment = tailLength / targets.length;
      targets.forEach((reveal, index) => {
        const stop = Math.max(0, end - segment * (targets.length - 1 - index));
        const start = Math.max(0, stop - segment);
        if (mobile) {
          reveal.setAttribute(
            "d",
            routeSlice(samples, start, stop),
          );
          // Preserve dot spacing across the short fade segments.
          reveal.setAttribute("stroke-dashoffset", String(start % 8.5));
          return;
        }
        reveal.setAttribute(
          "stroke-dasharray",
          `${Math.max(0.001, stop - start)} ${total + 1}`,
        );
        reveal.setAttribute("stroke-dashoffset", String(-start));
      });
      // Once the pin releases, the route leaves with its cards rather than
      // remaining fixed where the outgoing card and incoming heading pass.
      route.setAttribute("transform", `translate(0 ${-beyond})`);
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
