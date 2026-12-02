import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "./motion.jsx";
import "./home-motion.css";

const finePointerQuery = "(hover: hover) and (pointer: fine)";
const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));

/** A viewport-sized paper grid. It sleeps as soon as the pointer and dots settle. */
export function HomeAtmosphere() {
  const canvasRef = useRef(null);
  const cursorRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const cursor = cursorRef.current;
    const shell = canvas?.closest(".home-shell");
    const context = canvas?.getContext("2d");
    if (!canvas || !cursor || !shell || !context) return;
    const pointerMedia = window.matchMedia(finePointerQuery);
    const pointer = { x: -1000, y: -1000, active: false, size: 12 };
    const follower = { x: 0, y: 0, size: 12, stretch: 0, angle: 0, initialized: false };
    let points = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frame = 0;
    let visible = true;
    let disposed = false;
    let paper = "#f4f4f2";
    let dotColor = "rgba(100, 114, 96, .25)";
    const interactive = () => !reduced && pointerMedia.matches && visible && !document.hidden;

    function paint() {
      frame = 0;
      if (disposed || !visible || document.hidden) return;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.fillStyle = paper;
      context.fillRect(0, 0, width, height);
      context.fillStyle = dotColor;
      const active = interactive() && pointer.active;
      let moving = false;
      points.forEach(point => {
        let destinationX = 0;
        let destinationY = 0;
        if (active) {
          const dx = point.x - pointer.x;
          const dy = point.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 155) {
            const force = (1 - distance / 155) ** 2 * 20;
            destinationX = distance > .01 ? dx / distance * force : 0;
            destinationY = distance > .01 ? dy / distance * force : -force;
          }
        }
        point.dx += (destinationX - point.dx) * .17;
        point.dy += (destinationY - point.dy) * .17;
        if (Math.abs(destinationX - point.dx) + Math.abs(destinationY - point.dy) > .045) moving = true;
        else { point.dx = destinationX; point.dy = destinationY; }
        context.beginPath();
        context.arc(point.x + point.dx, point.y + point.dy, 1, 0, Math.PI * 2);
        context.fill();
      });
      if (active) {
        const dx = pointer.x - follower.x;
        const dy = pointer.y - follower.y;
        const distance = Math.hypot(dx, dy);
        follower.x += dx * .38;
        follower.y += dy * .38;
        follower.size += (pointer.size - follower.size) * .22;
        const stretch = Math.min(distance / 180, .16);
        follower.stretch += (stretch - follower.stretch) * .25;
        if (distance > .5) follower.angle = Math.atan2(dy, dx) * 180 / Math.PI;
        if (distance > .12 || Math.abs(pointer.size - follower.size) > .1 || follower.stretch > .002) moving = true;
        cursor.style.width = `${follower.size.toFixed(2)}px`;
        cursor.style.height = `${follower.size.toFixed(2)}px`;
        cursor.style.transform = `translate3d(${follower.x.toFixed(2)}px,${follower.y.toFixed(2)}px,0) translate(-50%,-50%) rotate(${follower.angle.toFixed(1)}deg) scale(${(1 + follower.stretch).toFixed(3)},${(1 - follower.stretch * .55).toFixed(3)})`;
      }
      if (moving) frame = requestAnimationFrame(paint);
    }
    function wake() {
      if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(paint);
    }
    function hidePointer() {
      const wasActive = pointer.active || follower.initialized;
      pointer.active = false;
      follower.initialized = false;
      cursor.style.opacity = "0";
      shell.removeAttribute("data-home-pointer");
      if (wasActive) wake();
    }
    function onPointerMove(event) {
      if (event.pointerType !== "mouse" || !interactive()) { hidePointer(); return; }
      const target = event.target instanceof Element ? event.target : null;
      if (!target || !shell.contains(target)
          || target.closest("input, textarea, select, [contenteditable='true'], [data-cursor='none']")) {
        hidePointer();
        return;
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      pointer.size = target.closest("a, button, summary, [role='button'], [data-cursor='link']") ? 32
        : target.closest("h1, h2, h3, [data-cursor='large']") ? 64 : 12;
      if (!follower.initialized) {
        follower.x = pointer.x;
        follower.y = pointer.y;
        follower.size = pointer.size;
        follower.stretch = 0;
        follower.initialized = true;
      }
      cursor.style.opacity = "1";
      shell.dataset.homePointer = "active";
      wake();
    }
    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      const style = getComputedStyle(shell);
      paper = style.getPropertyValue("--home-paper").trim() || "#f4f4f2";
      dotColor = style.getPropertyValue("--home-grid-dot").trim() || "rgba(100, 114, 96, .25)";
      points = [];
      for (let y = 24; y < height + 24; y += 48) {
        for (let x = 24; x < width + 24; x += 48) points.push({ x, y, dx: 0, dy: 0 });
      }
      wake();
    }
    function onVisibility() {
      hidePointer();
      if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
      else wake();
    }
    function onPointerCapabilityChange() { hidePointer(); wake(); }
    function onKeyDown(event) {
      if (event.key === "Tab") hidePointer();
    }
    const observer = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? true;
      canvas.style.opacity = visible ? "1" : "0";
      if (!visible) { hidePointer(); cancelAnimationFrame(frame); frame = 0; }
      else wake();
    }) : null;
    observer?.observe(shell);
    shell.addEventListener("pointermove", onPointerMove, { passive: true });
    shell.addEventListener("pointerleave", hidePointer);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("blur", hidePointer);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("keydown", onKeyDown);
    pointerMedia.addEventListener("change", onPointerCapabilityChange);
    resize();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      shell.removeAttribute("data-home-pointer");
      cursor.style.opacity = "0";
      shell.removeEventListener("pointermove", onPointerMove);
      shell.removeEventListener("pointerleave", hidePointer);
      window.removeEventListener("resize", resize);
      window.removeEventListener("blur", hidePointer);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("keydown", onKeyDown);
      pointerMedia.removeEventListener("change", onPointerCapabilityChange);
    };
  }, [reduced]);

  return <>
    <canvas ref={canvasRef} className="home-atmosphere" aria-hidden="true" />
    <span ref={cursorRef} className="home-cursor" aria-hidden="true" />
  </>;
}

/** Text stays readable to assistive technology; only the decorative glyphs move. */
export function KineticText({ children, className = "" }) {
  const text = typeof children === "string" ? children : String(children ?? "");
  const elementRef = useRef(null);
  const animations = useRef(new Set());
  const reduced = useReducedMotion();
  const animateWave = useRef(() => {});

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    const stop = () => {
      animations.current.forEach(animation => animation.cancel());
      animations.current.clear();
    };
    function wave() {
      if (reduced || !window.matchMedia(finePointerQuery).matches) return;
      stop();
      const letters = [...element.querySelectorAll(".home-kinetic-letter")];
      const lift = clamp(parseFloat(getComputedStyle(element).fontSize) * .055, 2, 8);
      letters.forEach((letter, index) => {
        if (!letter.animate) return;
        const animation = letter.animate([
          { transform: "translateY(0)" },
          { transform: `translateY(-${lift}px)`, offset: .42 },
          { transform: "translateY(0)" },
        ], { duration: 430, delay: Math.min(index * 13, 230), easing: "cubic-bezier(.22,1,.36,1)" });
        animations.current.add(animation);
        animation.finished.catch(() => {}).finally(() => animations.current.delete(animation));
      });
    }
    animateWave.current = wave;
    const interactiveAncestor = element.closest("a, button, summary, [tabindex]");
    const focusTarget = interactiveAncestor && interactiveAncestor !== element.closest("#main-content") ? interactiveAncestor : null;
    focusTarget?.addEventListener("focus", wave);
    return () => { animateWave.current = () => {}; focusTarget?.removeEventListener("focus", wave); stop(); };
  }, [text, reduced]);

  return (
    <span ref={elementRef} className={`home-kinetic ${className}`.trim()} aria-label={text}
      onPointerEnter={event => { if (event.pointerType === "mouse") animateWave.current(); }}
      onFocus={() => animateWave.current()}>
      <span className="home-kinetic-readable">{text}</span>
      <span aria-hidden="true" className="home-kinetic-visual">
        {text.split(/(\s+)/).map((word, wordIndex) => /^\s+$/.test(word)
          ? <span className="home-kinetic-space" key={wordIndex}>{word}</span>
          : <span className="home-kinetic-word" key={wordIndex}>{Array.from(word).map((letter, index) =>
            <span className="home-kinetic-letter" aria-hidden="true" key={index}>{letter}</span>)}</span>)}
      </span>
    </span>
  );
}

const headlineGreeting = ["HI,", "I’M LIZA."];
const headlineRole = ["PRODUCT", "DESIGNER"];
const greetingLength = headlineGreeting.join("").length;
const roleLength = headlineRole.join("").length;

/** Type and erase each phrase in a continuous, readable loop. */
export function AnimatedHeadline({ active = true }) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState({ phase: "greeting", count: 0 });

  useEffect(() => {
    if (reduced) {
      setStep({ phase: "complete", count: roleLength });
      return;
    }
    if (!active) return;
    let current = { phase: "greeting", count: 0 };
    let timer;
    let due = 0;
    let remaining = 140;
    let paused = document.hidden;
    setStep(current);

    const schedule = delay => {
      remaining = delay;
      if (paused) return;
      due = performance.now() + delay;
      timer = window.setTimeout(advance, delay);
    };
    const advance = () => {
      let delay;
      switch (current.phase) {
        case "greeting":
          current = { phase: "greeting", count: current.count + 1 };
          if (current.count === greetingLength) {
            current.phase = "greeting-hold";
            delay = 1800;
          } else delay = 65;
          break;
        case "greeting-hold":
          current = { phase: "erasing", count: greetingLength };
          delay = 45;
          break;
        case "erasing":
          current = { phase: "erasing", count: current.count - 1 };
          if (current.count === 0) {
            current.phase = "role";
            delay = 240;
          } else delay = 45;
          break;
        case "role":
          current = { phase: "role", count: current.count + 1 };
          if (current.count === roleLength) {
            current.phase = "complete";
            delay = 2400;
          } else delay = 75;
          break;
        case "complete":
          current = { phase: "erasing-role", count: roleLength };
          delay = 45;
          break;
        case "erasing-role":
          current = { phase: "erasing-role", count: current.count - 1 };
          if (current.count === 0) {
            current.phase = "greeting";
            delay = 300;
          } else delay = 45;
          break;
      }
      setStep(current);
      schedule(delay);
    };
    const onVisibility = () => {
      if (document.hidden) {
        remaining = Math.max(0, due - performance.now());
        paused = true;
        window.clearTimeout(timer);
      } else if (paused) {
        paused = false;
        schedule(remaining);
      }
    };
    schedule(remaining);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active, reduced]);

  const phase = reduced ? "complete" : step.phase;
  const count = reduced ? roleLength : step.count;
  const roleVisible = phase === "role" || phase === "complete" || phase === "erasing-role";
  const layer = (words, kind, visible) => {
    let offset = 0;
    return <span className={`home-headline-layer home-headline-layer--${kind}`} aria-hidden="true"
      data-visible={visible}>
      {words.map(word => {
        const wordOffset = offset;
        offset += Array.from(word).length;
        return <span className="home-headline-word" key={word}>
          {Array.from(word).map((letter, index) => {
            const position = wordOffset + index;
            return <span key={index} className="home-headline-letter"
              data-typed={visible && position < count}
              data-caret={visible && phase !== "complete" && phase !== "greeting-hold" && position === count - 1}>
              {letter}
            </span>;
          })}
        </span>;
      })}
    </span>;
  };

  return <span className="home-typed-headline" data-phase={phase} data-active={active}>
    <span className="home-kinetic-readable">Liza Gribovskaya — Product Designer</span>
    {layer(headlineGreeting, "greeting", !roleVisible)}
    {layer(headlineRole, "role", roleVisible)}
  </span>;
}

/** The size badge reports this frame's measured layout bounds, including its border. */
export function SelectionFrame({ children, className = "", active = true, onReady }) {
  const frameRef = useRef(null);
  const badgeRef = useRef(null);
  const callbackRef = useRef(onReady);
  const drawnRef = useRef(false);
  const [phase, setPhase] = useState("waiting");
  const reduced = useReducedMotion();
  callbackRef.current = onReady;
  useLayoutEffect(() => {
    const frame = frameRef.current;
    const badge = badgeRef.current;
    if (!frame || !badge) return;
    let active = true;
    function measure() {
      if (!active) return;
      badge.textContent = `${Math.round(frame.offsetWidth)} × ${Math.round(frame.offsetHeight)}`;
    }
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    observer?.observe(frame);
    if (!observer) window.addEventListener("resize", measure, { passive: true });
    document.fonts?.ready.then(measure);
    measure();
    return () => { active = false; observer?.disconnect(); window.removeEventListener("resize", measure); };
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!active || !frame || drawnRef.current) return;
    let disposed = false;
    let complete = false;
    const animations = [];
    const finish = () => {
      if (disposed || complete) return;
      complete = true;
      drawnRef.current = true;
      setPhase("ready");
      callbackRef.current?.();
    };
    const outline = frame.querySelector(".home-frame-drawing");
    const cursor = frame.querySelector(".home-frame-drag-cursor");
    if (reduced || !outline?.animate || !cursor?.animate) {
      finish();
      return;
    }

    setPhase("drawing");
    const { width, height } = frame.getBoundingClientRect();
    const timing = { duration: 880, delay: 180, easing: "cubic-bezier(.65,0,.35,1)", fill: "both" };
    const drawing = outline.animate([
      { transform: `scale(${1 / width}, ${1 / height})` },
      { transform: "scale(1, 1)" },
    ], timing);
    animations.push(drawing, cursor.animate([
      { transform: "translate(-1px, -1px)" },
      { transform: `translate(${width - 1}px, ${height - 1}px)` },
    ], timing));
    drawing.finished.then(finish).catch(() => {});
    const fallback = window.setTimeout(finish, 1200);
    // Finish cleanly if the viewport changes midway through the measured drag.
    window.addEventListener("resize", finish, { passive: true, once: true });
    return () => {
      disposed = true;
      window.clearTimeout(fallback);
      animations.forEach(animation => animation.cancel());
      window.removeEventListener("resize", finish);
    };
  }, [active, reduced]);

  return (
    <span ref={frameRef} className={`home-selection-frame ${className}`.trim()} data-frame-phase={phase}>
      {children}
      <svg className="home-frame-drawing" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <rect x="0" y="0" width="100" height="100" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg className="home-frame-drag-cursor" width="21" height="26" viewBox="0 0 21 26" aria-hidden="true">
        <path d="M1 1L19 14L11 15L7 23L1 1Z" />
      </svg>
      <span className="home-selection-handle home-selection-handle-tl" aria-hidden="true" />
      <span className="home-selection-handle home-selection-handle-tr" aria-hidden="true" />
      <span className="home-selection-handle home-selection-handle-bl" aria-hidden="true" />
      <span className="home-selection-handle home-selection-handle-br" aria-hidden="true" />
      <span ref={badgeRef} className="home-selection-size" aria-hidden="true" />
    </span>
  );
}

function IntroWordmark() {
  return <>Elizaveta Gr<span className="home-intro-mushroom-letter"><svg viewBox="0 0 52 74" aria-hidden="true">
    <path d="M2 26C2 12 13 5 26 5S50 12 50 26C36 30 16 30 2 26Z M21 28L18 69Q26 73 34 69L31 28Z" />
  </svg></span>bovskaya</>;
}

/** A short wordmark fill, followed by a curtain reveal into the live headline. */
export function HomeIntro({ onComplete }) {
  const overlayRef = useRef(null);
  const countRef = useRef(null);
  const callbackRef = useRef(onComplete);
  const completeRef = useRef(false);
  const reduced = useReducedMotion();
  callbackRef.current = onComplete;
  const finish = () => {
    if (completeRef.current) return;
    completeRef.current = true;
    callbackRef.current?.();
  };

  useEffect(() => {
    const overlay = overlayRef.current;
    if (reduced || !overlay) { finish(); return; }
    let frame = 0;
    let startedAt;
    let lastCount = -1;
    let exiting = false;
    const animations = [];
    const timers = [];

    function reveal() {
      if (exiting || completeRef.current) return;
      exiting = true;
      overlay.dataset.phase = "reveal";
      if (!overlay.animate) { finish(); return; }
      const curtain = overlay.animate([
        { transform: "translateY(0)" },
        { transform: "translateY(-100%)" },
      ], { duration: 600, easing: "cubic-bezier(.76,0,.24,1)", fill: "forwards" });
      animations.push(curtain);
      curtain.finished.then(finish).catch(() => {});
    }

    function paint(time) {
      if (completeRef.current) return;
      startedAt ??= time;
      const progress = clamp((time - startedAt) / 1250, 0, 1);
      // These percentages describe the intro timeline, not network transfer.
      const eased = progress < .5 ? 2 * progress ** 2 : 1 - (-2 * progress + 2) ** 2 / 2;
      overlay.style.setProperty("--intro-empty", `${(100 - eased * 100).toFixed(2)}%`);
      const count = Math.round(eased * 100);
      if (count !== lastCount && countRef.current) {
        countRef.current.textContent = `${count}%`;
        lastCount = count;
      }
      if (progress < 1) frame = requestAnimationFrame(paint);
      else timers.push(window.setTimeout(reveal, 150));
    }

    frame = requestAnimationFrame(paint);
    // Never leave the homepage inert if an animation is interrupted or throttled.
    timers.push(window.setTimeout(finish, 2200));
    const onKeyDown = event => { if (event.key === "Escape" || event.key === "Tab") finish(); };
    const onFocus = event => { if (!overlay.contains(event.target)) finish(); };
    const onVisibility = () => { if (document.hidden) finish(); };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("wheel", finish, { passive: true, once: true });
    window.addEventListener("touchstart", finish, { passive: true, once: true });
    window.addEventListener("resize", finish, { passive: true, once: true });
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(window.clearTimeout);
      animations.forEach(animation => animation.cancel());
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("wheel", finish);
      window.removeEventListener("touchstart", finish);
      window.removeEventListener("resize", finish);
    };
  }, [reduced]);

  if (reduced) return null;
  return (
    <div ref={overlayRef} className="home-intro" data-phase="fill" data-cursor="none" onPointerDown={finish}>
      <div className="home-intro-stage" aria-hidden="true">
        <div className="home-intro-wordmark">
          <span className="home-intro-wordmark-layer home-intro-wordmark-base"><IntroWordmark /></span>
          <span className="home-intro-wordmark-layer home-intro-wordmark-fill"><IntroWordmark /></span>
        </div>
      </div>
      <span className="visually-hidden" role="status">Портфолио Елизаветы Грибовской</span>
      <span ref={countRef} className="home-intro-count" aria-hidden="true">0%</span>
    </div>
  );
}
