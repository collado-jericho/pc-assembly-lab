/* =========================================================
   VIRTURIG TITLE
   Big animated "VirtuRig" logo text for the main menu.
   Letters drop in, a light wave keeps running through them,
   each letter bounces when you hover it, and a circuit
   underline draws itself with a glowing dot running along it.
========================================================= */

import { useEffect, useRef } from "react";
import { animate, createScope, createTimeline, stagger, svg, utils } from "animejs";

/* ★ The title text: first part white, second part blue */
const PART_1 = "Virtu";
const PART_2 = "Rig";

export default function VirtuRigTitle() {
  const root = useRef(null);
  const scope = useRef(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    scope.current = createScope({ root }).add(() => {
      // Hide everything first so nothing flashes before its turn
      utils.set(".vr-letter", { opacity: 0 });
      utils.set(".vr-node", { opacity: 0, scale: 0 });

      // 1. Letters drop in one by one, then the underline draws
      createTimeline()
        .add(".vr-letter", {
          y: [-70, 0],
          rotate: [-30, 0],
          scale: [0.5, 1],
          opacity: [0, 1],
          duration: 1000,
          delay: stagger(70),
          ease: "outElastic(1, .6)",
        })
        .add(svg.createDrawable(".vr-line"), {
          draw: ["0.5 0.5", "0 1"],
          duration: 700,
          ease: "inOutQuad",
        }, "-=600")
        .add(".vr-node", { scale: [0, 1], opacity: [0, 1], duration: 400, ease: "outBack" }, "-=200");

      // 2. A light wave keeps running through the letters
      animate(".vr-wave", {
        y: [0, -10, 0],
        color: (el) => (el.dataset.blue ? ["#38bdf8", "#e0f2fe", "#38bdf8"] : ["#f8fafc", "#7dd3fc", "#f8fafc"]),
        duration: 900,
        delay: stagger(90, { start: 1800 }),
        loopDelay: 2400,
        ease: "inOutSine",
        loop: true,
      });

      // 3. A glowing dot travels along the underline
      animate(".vr-dot", {
        ...svg.createMotionPath(root.current.querySelector(".vr-line")),
        opacity: [0, 1, 1, 0],
        duration: 1800,
        delay: 2000,
        loopDelay: 1200,
        ease: "inOutSine",
        loop: true,
      });
    });

    return () => scope.current && scope.current.revert();
  }, []);

  // Each letter bounces when the mouse touches it
  const bounce = (e) => {
    animate(e.currentTarget, {
      y: [0, -22, 0],
      rotate: [0, -12, 0],
      scale: [1, 1.15, 1],
      duration: 700,
      ease: "outElastic(1, .5)",
    });
  };

  const letters = [
    ...PART_1.split("").map((ch) => [ch, false]),
    ...PART_2.split("").map((ch) => [ch, true]),
  ];

  return (
    <div ref={root} className="vr-title-wrap">
      <h1 className="vr-title" aria-label={PART_1 + PART_2}>
        {letters.map(([ch, blue], i) => (
          <span key={i} className="vr-letter" onMouseEnter={bounce} aria-hidden="true">
            <span className={`vr-wave ${blue ? "vr-blue" : "vr-white"}`} data-blue={blue ? "1" : undefined}>
              {ch}
            </span>
          </span>
        ))}
      </h1>

      {/* Circuit-style underline */}
      <svg className="vr-underline" viewBox="0 0 360 16" aria-hidden="true">
        <path className="vr-line" d="M8 8 H140 L150 3 H210 L220 8 H352" fill="none"
          stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle className="vr-node" cx="8" cy="8" r="4" fill="#38bdf8" />
        <circle className="vr-node" cx="352" cy="8" r="4" fill="#38bdf8" />
        <circle className="vr-dot" cx="0" cy="0" r="3.5" fill="#e0f2fe" opacity="0" />
      </svg>
    </div>
  );
}