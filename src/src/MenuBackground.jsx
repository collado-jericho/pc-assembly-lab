/* =========================================================
   MENU BACKGROUND (alive version)
   Animated computer scene behind the VirtuRig main menu.
   Anime.js v4: line drawing, motion paths, grid stagger,
   random drifting shapes and mouse-follow parallax.
========================================================= */

import { useEffect, useRef } from "react";
import {
  animate,
  createAnimatable,
  createScope,
  createTimeline,
  stagger,
  svg,
  utils,
} from "animejs";

/* ★ Dot grid size */
const COLS = 23;
const ROWS = 14;
const DOTS = [];
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) DOTS.push([24 + c * 52, 22 + r * 58]);
}

/* ★ Circuit traces (each one gets a glowing pulse that travels along it) */
const TRACES = [
  "M0 720 H250 L290 690 H520 L560 660 H760",
  "M1200 690 H1130 L1100 660 H1044 V525",
  "M1200 110 H1150 L1122 138 V225",
  "M0 140 H60 L85 165 V239",
  "M272 400 H300 L320 420 V610 H960 L990 580 V525",
  "M640 0 V60 L680 100 H980 V225",
  "M520 800 V770 L490 740 H160 V497",
];

/* Outline shapes of the monitor + keyboard and of the tower */
const MONITOR = [
  ["rect", { x: 70, y: 230, width: 330, height: 210, rx: 14 }],
  ["rect", { x: 88, y: 248, width: 294, height: 160, rx: 6 }],
  ["path", { d: "M215 440 V485 M255 440 V485" }],
  ["rect", { x: 175, y: 485, width: 120, height: 12, rx: 6 }],
  ["rect", { x: 110, y: 520, width: 250, height: 40, rx: 6 }],
];
const TOWER = [
  ["rect", { x: 840, y: 180, width: 250, height: 400, rx: 14 }],
  ["rect", { x: 862, y: 205, width: 160, height: 350, rx: 8 }],
  ["path", { d: "M1050 205 V555" }],
  ["circle", { cx: 1070, cy: 228, r: 9 }],
  ["rect", { x: 878, y: 222, width: 128, height: 200, rx: 4 }],
  ["circle", { cx: 930, cy: 290, r: 30 }],
  ["rect", { x: 878, y: 440, width: 130, height: 30, rx: 3 }],
  ["circle", { cx: 910, cy: 455, r: 11 }],
  ["circle", { cx: 970, cy: 455, r: 11 }],
  ["rect", { x: 878, y: 500, width: 128, height: 45, rx: 4 }],
];

/* ★ Floating PC parts: [type, x, y] */
const FLOATERS = [
  ["chip", 370, 140],
  ["ram", 830, 150],
  ["fan", 320, 650],
  ["ssd", 880, 660],
  ["gpu", 110, 645],
  ["chip", 1160, 650],
  ["fan", 600, 735],
  ["ram", 560, 60],
];

/* Code lines on the monitor screen */
const CODE = [150, 210, 120, 240, 180, 90];

/* Keyboard keys */
const KEYS = [];
for (let r = 0; r < 3; r++) {
  for (let c = 0; c < 12; c++) KEYS.push([120 + c * 19.5, 528 + r * 10]);
}

const STROKE = "#38bdf8";

function Shapes({ list, className }) {
  return list.map(([Tag, props], i) => <Tag key={i} className={className} {...props} />);
}

/* Fan blades drawn around a center point */
function Blades({ cx, cy, r, width = 2 }) {
  return (
    <g className="mb-spin">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="transparent" />
      {[0, 90, 180, 270].map((a) => (
        <path
          key={a}
          d={`M${cx} ${cy} Q${cx + r * 0.6} ${cy - r * 0.55} ${cx + r * 0.1} ${cy - r * 0.9}`}
          transform={`rotate(${a} ${cx} ${cy})`}
          fill="none"
          stroke={STROKE}
          strokeWidth={width}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

/* Small PC part icons, all drawn around (0, 0) */
function PartIcon({ type }) {
  const p = { fill: "none", stroke: STROKE, strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" };
  if (type === "chip")
    return (
      <g {...p}>
        <rect x="-16" y="-16" width="32" height="32" rx="3" />
        <rect x="-8" y="-8" width="16" height="16" rx="2" />
        <path d="M-10 -16 V-22 M0 -16 V-22 M10 -16 V-22 M-10 16 V22 M0 16 V22 M10 16 V22 M-16 -10 H-22 M-16 0 H-22 M-16 10 H-22 M16 -10 H22 M16 0 H22 M16 10 H22" />
      </g>
    );
  if (type === "ram")
    return (
      <g {...p}>
        <rect x="-32" y="-9" width="64" height="18" rx="2" />
        <path d="M-24 -4 h8 v8 h-8 z M-10 -4 h8 v8 h-8 z M4 -4 h8 v8 h-8 z M18 -4 h8 v8 h-8 z" />
      </g>
    );
  if (type === "ssd")
    return (
      <g {...p}>
        <rect x="-26" y="-8" width="52" height="16" rx="2" />
        <rect x="-18" y="-4" width="14" height="8" rx="1" />
        <circle cx="18" cy="0" r="2.5" />
      </g>
    );
  if (type === "gpu")
    return (
      <g {...p}>
        <rect x="-34" y="-13" width="68" height="26" rx="3" />
        <circle cx="-15" cy="0" r="8" />
        <circle cx="15" cy="0" r="8" />
      </g>
    );
  return (
    <g {...p}>
      <rect x="-20" y="-20" width="40" height="40" rx="6" />
      <circle cx="0" cy="0" r="15" />
      <Blades cx={0} cy={0} r={12} width={1.6} />
    </g>
  );
}

export default function MenuBackground() {
  const root = useRef(null);
  const scope = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    let layers = [];

    scope.current = createScope({ root }).add((self) => {
      /* ---------- 1. Dot grid ---------- */
      // Slow breathing wave from the center
      animate(".mb-dot", {
        opacity: [0.1, 0.5],
        scale: [1, 1.6],
        delay: stagger(80, { grid: [COLS, ROWS], from: "center" }),
        duration: 1400,
        ease: "inOutQuad",
        loop: true,
        alternate: true,
      });

      // Ripple from any dot (used by the timer and by mouse clicks)
      self.add("ripple", (index) => {
        animate(".mb-dot", {
          r: [1.6, 4.5, 1.6],
          fill: ["#94a3b8", "#7dd3fc", "#94a3b8"],
          delay: stagger(35, { grid: [COLS, ROWS], from: index }),
          duration: 900,
          ease: "inOutQuad",
        });
      });

      /* ---------- 2. Computer outlines ---------- */
      // Draw in once
      animate(svg.createDrawable(".mb-draw"), {
        draw: ["0 0", "0 1"],
        duration: 1800,
        delay: stagger(70),
        ease: "inOutQuart",
      });

      // Bright light that keeps running around every outline
      animate(svg.createDrawable(".mb-run"), {
        draw: ["0 0", "0 0.2", "0.8 1", "1 1"],
        duration: () => utils.random(2600, 4200),
        delay: stagger(260, { start: 1600 }),
        ease: "inOutSine",
        loop: true,
      });

      // Monitor and tower gently float up and down
      animate(".mb-bob", {
        y: [-7, 7],
        duration: 2600,
        delay: stagger(900),
        ease: "inOutSine",
        loop: true,
        alternate: true,
      });

      /* ---------- 3. Circuit traces + data pulses ---------- */
      animate(svg.createDrawable(".mb-trace"), {
        draw: ["0 0", "0 1", "1 1"],
        duration: 3200,
        delay: stagger(450),
        ease: "inOutSine",
        loop: true,
      });

      root.current.querySelectorAll(".mb-pulse").forEach((pulse, i) => {
        const path = root.current.querySelector(`#mb-trace-${i}`);
        animate(pulse, {
          ...svg.createMotionPath(path),
          opacity: [0, 1, 1, 0],
          duration: 1600,
          delay: i * 450,
          loopDelay: 1600,
          ease: "inOutSine",
          loop: true,
        });
      });

      /* ---------- 4. Floating PC parts drift at random ---------- */
      root.current.querySelectorAll(".mb-float").forEach((part) => {
        animate(part, {
          x: () => utils.random(-60, 60),
          y: () => utils.random(-45, 45),
          rotate: () => utils.random(-120, 120),
          scale: () => utils.random(0.8, 1.25, 2),
          duration: () => utils.random(2400, 4200),
          ease: "inOutSine",
          loop: true,
          onLoop: (anim) => anim.refresh(), // pick a new random spot every loop
        });
      });

      /* ---------- 5. Details ---------- */
      animate(".mb-spin", { rotate: 360, duration: 1400, ease: "linear", loop: true });

      createTimeline({ loop: true, loopDelay: 700 })
        .add(".mb-code", {
          scaleX: [0, 1],
          opacity: [0, 1],
          duration: 450,
          delay: stagger(220),
          ease: "outQuad",
        })
        .add(".mb-code", { opacity: 0, duration: 400 }, "+=1600");

      animate(".mb-cursor", { opacity: [1, 0], duration: 500, loop: true, alternate: true });
      animate(".mb-scan", { y: [0, 156], opacity: [0, 0.5, 0], duration: 2400, ease: "linear", loop: true });

      animate(".mb-ram", {
        opacity: [0.3, 1],
        duration: 700,
        delay: stagger(150),
        ease: "inOutQuad",
        loop: true,
        alternate: true,
      });

      animate(".mb-key", {
        opacity: [0.15, 0.9, 0.15],
        duration: () => utils.random(700, 1800),
        delay: () => utils.random(0, 3000),
        loop: true,
      });

      animate(".mb-led", { opacity: [1, 0.25], duration: 900, loop: true, alternate: true });

      /* ---------- 6. Mouse parallax (layers follow the cursor) ---------- */
      layers = [
        [createAnimatable(".mb-layer-back", { x: 900, y: 900, ease: "out(3)" }), 12],
        [createAnimatable(".mb-layer-mid", { x: 900, y: 900, ease: "out(3)" }), 26],
        [createAnimatable(".mb-layer-front", { x: 900, y: 900, ease: "out(3)" }), 46],
      ];
    });

    const methods = scope.current.methods;

    // Layers drift opposite to the mouse, like depth
    const onMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      layers.forEach(([layer, depth]) => {
        layer.x(-nx * depth);
        layer.y(-ny * depth);
      });
    };

    // Clicking anywhere sends a ripple through the dots from that point
    const onClick = (e) => {
      const rect = root.current.getBoundingClientRect();
      const col = Math.round((e.clientX - rect.left) / rect.width * (COLS - 1));
      const row = Math.round((e.clientY - rect.top) / rect.height * (ROWS - 1));
      methods.ripple(utils.clamp(row, 0, ROWS - 1) * COLS + utils.clamp(col, 0, COLS - 1));
    };

    // A random ripple every few seconds, even without the mouse
    const timer = setInterval(() => methods.ripple(utils.random(0, DOTS.length - 1)), 3200);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onClick);

    return () => {
      clearInterval(timer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onClick);
      scope.current && scope.current.revert();
    };
  }, []);

  const outline = {
    fill: "none",
    stroke: STROKE,
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  const runLight = { ...outline, stroke: "#bae6fd", strokeWidth: 2.6, filter: "url(#mb-glow)" };

  return (
    <svg
      ref={root}
      className="menu-bg"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <filter id="mb-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="mb-vignette" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#05080f" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#05080f" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#05080f" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* ===== Back layer: dots, traces, pulses ===== */}
      <g className="mb-layer-back">
        {DOTS.map(([x, y], i) => (
          <circle key={i} className="mb-dot" cx={x} cy={y} r="1.6" fill="#94a3b8" opacity="0.15" />
        ))}
        <g fill="none" stroke={STROKE} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.55">
          {TRACES.map((d, i) => (
            <path key={i} id={`mb-trace-${i}`} className="mb-trace" d={d} />
          ))}
        </g>
        {TRACES.map((_, i) => (
          <circle key={i} className="mb-pulse" cx="0" cy="0" r="3.5" fill="#7dd3fc" filter="url(#mb-glow)" opacity="0" />
        ))}
      </g>

      {/* ===== Middle layer: monitor + tower ===== */}
      <g className="mb-layer-mid">
        {/* Monitor + keyboard (left) */}
        <g className="mb-bob">
          {/* ★ Move/resize the whole monitor with this transform */}
          <g transform="translate(-40 60) scale(0.78)">
            <g {...outline} opacity="0.5"><Shapes list={MONITOR} className="mb-draw" /></g>
            <g {...runLight}><Shapes list={MONITOR} className="mb-run" /></g>
            {CODE.map((w, i) => (
              <rect key={i} className="mb-code" x="104" y={266 + i * 20} width={w} height="6" rx="3"
                fill={i % 3 === 0 ? "#22d3ee" : STROKE} opacity="0.7" />
            ))}
            <rect className="mb-scan" x="90" y="250" width="290" height="2" fill="#7dd3fc" opacity="0" />
            <rect className="mb-cursor" x="104" y="386" width="10" height="8" fill="#e0f2fe" />
            <circle className="mb-led" cx="235" cy="424" r="3" fill="#4ade80" />
            {KEYS.map(([x, y], i) => (
              <rect key={i} className="mb-key" x={x} y={y} width="14" height="6" rx="1.5" fill={STROKE} opacity="0.2" />
            ))}
          </g>
        </g>

        {/* Tower PC (right) */}
        <g className="mb-bob">
          {/* ★ Move/resize the whole tower with this transform */}
          <g transform="translate(320 90) scale(0.75)">
            <g {...outline} opacity="0.5"><Shapes list={TOWER} className="mb-draw" /></g>
            <g {...runLight}><Shapes list={TOWER} className="mb-run" /></g>
            <Blades cx={930} cy={290} r={26} />
            <Blades cx={910} cy={455} r={9} />
            <Blades cx={970} cy={455} r={9} />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} className="mb-ram" x={970 + i * 8} y="258" width="4" height="64" rx="1.5" fill="#a78bfa" opacity="0.4" />
            ))}
            <circle className="mb-led" cx="1070" cy="228" r="3" fill="#4ade80" />
          </g>
        </g>
      </g>

      {/* ===== Front layer: floating PC parts ===== */}
      <g className="mb-layer-front" opacity="0.55">
        {FLOATERS.map(([type, x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g className="mb-float">
              <PartIcon type={type} />
            </g>
          </g>
        ))}
      </g>

      {/* Darken the center so the menu stays readable */}
      <rect x="0" y="0" width="1200" height="800" fill="url(#mb-vignette)" />
    </svg>
  );
}