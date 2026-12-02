import { localPath, sitePath } from "./site-path.js";
import { websiteCases } from "./website-cases.js";
import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import "./motion.css";

const MOTION_KEY = "liza-portfolio:motion";
const MOTION_EVENT = "portfolio:motion-change";
const media = window.matchMedia("(prefers-reduced-motion: reduce)");
let preference;
try { preference = localStorage.getItem(MOTION_KEY) === "off" ? "off" : "on"; }
catch { preference = "on"; }
const motionListeners = new Set();
const motionSnapshot = () => media.matches ? "system" : preference === "off" ? "reduced" : "full";
export const prefersReducedMotion = () => motionSnapshot() !== "full";

function notifyMotion() {
  document.documentElement.dataset.motion = prefersReducedMotion() ? "reduced" : "full";
  motionListeners.forEach(listener => listener());
  window.dispatchEvent(new Event(MOTION_EVENT));
}
function onMotionStorage(event) {
  if (event.key !== MOTION_KEY && event.key !== null) return;
  try { preference = localStorage.getItem(MOTION_KEY) === "off" ? "off" : "on"; }
  catch { /* The in-memory preference remains usable. */ }
  notifyMotion();
}
function subscribeMotion(listener) {
  motionListeners.add(listener);
  if (motionListeners.size === 1) {
    media.addEventListener("change", notifyMotion);
    window.addEventListener("storage", onMotionStorage);
    document.documentElement.dataset.motion = prefersReducedMotion() ? "reduced" : "full";
  }
  return () => {
    motionListeners.delete(listener);
    if (!motionListeners.size) {
      media.removeEventListener("change", notifyMotion);
      window.removeEventListener("storage", onMotionStorage);
    }
  };
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, motionSnapshot, () => "reduced") !== "full";
}
export function MotionToggle() {
  const state = useSyncExternalStore(subscribeMotion, motionSnapshot, () => "reduced");
  const isReduced = state !== "full";
  return (
    <button type="button" className="motion-toggle" aria-pressed={!isReduced}
      disabled={state === "system"}
      title={state === "system" ? "Уменьшение движения включено в настройках устройства" : "Включить или выключить анимацию сайта"}
      onClick={() => {
        preference = isReduced ? "on" : "off";
        try { localStorage.setItem(MOTION_KEY, preference); } catch { /* Session-only setting. */ }
        notifyMotion();
      }}>
      <span className="motion-toggle-indicator" aria-hidden="true" />
      Анимация: {isReduced ? "выкл." : "вкл."}
    </button>
  );
}

const routes = new Set([...Object.keys(websiteCases), "/", "/cv", "/cases/pro", "/cases/cryptify", "/cases/smart-home",
  "/cases/smart-home/registration", "/cases/smart-home/home-screen", "/cases/smart-home/requests"]);
const scenarioIds = new Set(["registration", "home-screen", "requests"]);
const cleanPath = path => path.replace(/\/+$/, "") || "/";
function canonicalURL(input) {
  const url = new URL(input, location.href);
  url.pathname = localPath(url.pathname) === "/" ? sitePath("/") : cleanPath(url.pathname);
  if (localPath(url.pathname) === "/cases/smart-home" && scenarioIds.has(url.hash.slice(1))) {
    url.pathname += "/" + url.hash.slice(1);
    url.hash = "";
  }
  return url;
}
function currentRoute() {
  const url = canonicalURL(location.href);
  return { pathname: localPath(url.pathname), routeKey: url.pathname + url.search };
}
function anchorTarget(hash) {
  try { return hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null; }
  catch { return null; }
}
function focusTarget(target) {
  if (!target) return;
  const added = !target.hasAttribute("tabindex");
  if (added) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  if (added) target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
}

/** Small router for this portfolio's existing pages. Native link semantics remain intact. */
export function usePortfolioNavigation() {
  const [route, setRoute] = useState(currentRoute);
  useLayoutEffect(() => {
    const positions = new Map();
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    let lastURL = location.href;
    let currentId;
    let restoreFrame = 0;
    let transition;
    let navigationSequence = 0;
    let alive = true;
    const newId = () => window.crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`;
    const baseState = () => history.state && typeof history.state === "object" ? history.state : {};
    const savePosition = () => {
      // A native hash navigation changes location before its scroll event.
      if (location.href === lastURL) positions.set(currentId, { x: scrollX, y: scrollY });
    };
    const setEntry = (id, url = location.href) => {
      history.replaceState({ ...baseState(), __portfolio: { id } }, "", url);
      currentId = id;
      lastURL = location.href;
    };
    setEntry(history.state?.__portfolio?.id || newId(), canonicalURL(location.href));
    positions.set(currentId, { x: scrollX, y: scrollY });
    const initialAnchor = anchorTarget(location.hash);
    if (initialAnchor) initialAnchor.scrollIntoView({ behavior: "instant" });

    function positionPage(url, saved, focus) {
      const target = anchorTarget(url.hash);
      if (saved) window.scrollTo({ left: saved.x, top: saved.y, behavior: "instant" });
      else if (target) target.scrollIntoView({ behavior: "instant" });
      else window.scrollTo({ left: 0, top: 0, behavior: "instant" });
      if (focus) focusTarget(target || document.querySelector("main h1") || document.querySelector("main"));
    }
    function renderRoute(url, saved, focus, animate) {
      const sequence = ++navigationSequence;
      cancelAnimationFrame(restoreFrame);
      transition?.skipTransition();
      const commit = () => {
        if (!alive || sequence !== navigationSequence) return;
        flushSync(() => setRoute({ pathname: localPath(url.pathname), routeKey: url.pathname + url.search }));
        positionPage(url, saved, focus);
        // One second layout pass catches fonts and newly mounted content, not user scrolling.
        restoreFrame = requestAnimationFrame(() => { if (alive && sequence === navigationSequence) positionPage(url, saved, false); });
      };
      if (animate && !prefersReducedMotion() && typeof document.startViewTransition === "function") {
        try {
          transition = document.startViewTransition(commit);
          transition.ready.catch(() => {});
          transition.updateCallbackDone.catch(() => {});
          transition.finished.catch(() => {});
        } catch { commit(); }
      } else commit();
    }
    function onClick(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self") || link.rel.includes("external")) return;
      const url = canonicalURL(link.href);
      if (url.origin !== location.origin || !routes.has(localPath(url.pathname))) return;
      const current = canonicalURL(location.href);
      savePosition();
      // Own fragment scrolling too: browsers differ in whether a native hash
      // click dispatches popstate, and a pending route restore can override it.
      if (url.pathname === current.pathname && url.search === current.search && url.hash) {
        const target = anchorTarget(url.hash);
        if (!target) return;
        event.preventDefault();
        navigationSequence += 1;
        cancelAnimationFrame(restoreFrame);
        transition?.skipTransition();
        if (url.href !== current.href) {
          currentId = newId();
          history.pushState({ __portfolio: { id: currentId } }, "", url);
        }
        lastURL = location.href;
        target.scrollIntoView({ behavior: prefersReducedMotion() ? "instant" : "smooth" });
        focusTarget(target);
        return;
      }
      if (url.href === current.href) return;
      event.preventDefault();
      const id = newId();
      history.pushState({ __portfolio: { id } }, "", url);
      currentId = id;
      lastURL = location.href;
      renderRoute(url, null, true, true);
    }
    function onPop() {
      const url = canonicalURL(location.href);
      const previous = new URL(lastURL);
      // Some browsers dispatch popstate for a new native fragment navigation.
      // Its cloned state still has the current entry id; restoring that entry's
      // scroll would cancel the browser's anchor scroll. hashchange assigns the
      // new entry its own id after the browser has handled the fragment.
      if (history.state?.__portfolio?.id === currentId
          && url.pathname === previous.pathname && url.search === previous.search
          && url.hash !== previous.hash) return;
      currentId = history.state?.__portfolio?.id || newId();
      setEntry(currentId, url);
      renderRoute(url, positions.get(currentId), true, false);
    }
    function onHash() {
      if (location.href === lastURL) return; // popstate already restored this entry.
      const url = canonicalURL(location.href);
      setEntry(newId(), url);
      setRoute(currentRoute());
      positions.set(currentId, { x: scrollX, y: scrollY });
    }
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("scroll", savePosition, { passive: true });
    window.addEventListener("pagehide", savePosition);
    return () => {
      alive = false;
      cancelAnimationFrame(restoreFrame);
      transition?.skipTransition();
      history.scrollRestoration = previousRestoration;
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("scroll", savePosition);
      window.removeEventListener("pagehide", savePosition);
    };
  }, []);
  return route;
}

const revealSelector = [
  ".hero-kicker", ".intro-heading", ".hero .summary", ".hero-action", ".portfolio-heading",
  ".project-card", ".case-intro", ".case-scenario-intro", ".case-chapter-heading",
  ".case-content > .case-rich", ".case-content > .case-figure", ".case-section > h3",
  ".case-process-step", ".website-case-gallery-card", ".case-result > .case-rich", ".case-next-project-copy",
].join(",");

/** Motion only runs in response to visibility, scrolling, and the user's own input. */
export function useMotionSystem(routeKey) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const root = document.documentElement;
    const animations = new Set();
    const seen = new WeakSet();
    let alive = true;
    let revealObserver;
    if (!reduced && typeof IntersectionObserver !== "undefined") {
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const element = entry.target;
          if (!entry.isIntersecting || !element.getClientRects().length || seen.has(element)) return;
          if (element.closest("details:not([open])")) return;
          seen.add(element);
          revealObserver.unobserve(element);
          if (element.dataset.motionRevealed === "true" || !element.animate) return;
          element.dataset.motionRevealed = "true";
          const isResult = element.closest(".case-result, .case-outcome");
          const siblings = element.matches(".case-process-step, .website-case-gallery-card") ? [...element.parentElement.children] : [];
          const delay = Math.max(0, siblings.indexOf(element)) * 65;
          const animation = element.animate([
            { opacity: 0.3, translate: `0 ${isResult ? 18 : 14}px` },
            { opacity: 1, translate: "0 0" },
          ], { duration: isResult ? 600 : 520, delay, easing: "cubic-bezier(.22,1,.36,1)", fill: "none" });
          animations.add(animation);
          animation.finished.catch(() => {}).finally(() => animations.delete(animation));
        });
      }, { threshold: 0.06, rootMargin: "0px 0px -36px 0px" });
      main.querySelectorAll(revealSelector).forEach(element => revealObserver.observe(element));
    }

    const pointerMedia = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px)");
    const covers = [...main.querySelectorAll(".case-cover")];
    const navLinks = [...main.querySelectorAll(".case-contents a[href]")].flatMap(link => {
      const url = new URL(link.href, location.href);
      const target = url.pathname === location.pathname ? anchorTarget(url.hash) : null;
      return target ? [{ link, target }] : [];
    });
    let dimensions = { top: 0, end: 1, sections: [], covers: [] };
    let frame = 0;
    let needsMeasure = true;
    function paint() {
      frame = 0;
      if (!alive) return;
      const y = window.scrollY;
      const height = window.innerHeight;
      if (needsMeasure) {
        const rect = main.getBoundingClientRect();
        dimensions = {
          top: rect.top + y,
          end: rect.bottom + y,
          sections: navLinks.map(item => ({ ...item, top: item.target.getBoundingClientRect().top + y })),
          covers: covers.map(element => { const box = element.getBoundingClientRect(); return { element, top: box.top + y, height: box.height }; }),
        };
        needsMeasure = false;
      }
      const progress = Math.max(0, Math.min(1, (y - dimensions.top) / Math.max(1, dimensions.end - dimensions.top - height)));
      root.style.setProperty("--reading-progress", String(progress));
      let active = dimensions.sections[0];
      for (const item of dimensions.sections) if (item.top <= y + Math.min(210, height * 0.3)) active = item;
      dimensions.sections.forEach(item => {
        if (item === active) item.link.setAttribute("aria-current", "location");
        else item.link.removeAttribute("aria-current");
      });
      const driftAllowed = !reduced && pointerMedia.matches;
      dimensions.covers.forEach(({ element, top, height: coverHeight }) => {
        if (!driftAllowed) { element.style.removeProperty("--cover-drift"); return; }
        if (top + coverHeight < y || top > y + height) return;
        const distance = Math.max(-1, Math.min(1, (y + height / 2 - top - coverHeight / 2) / ((height + coverHeight) / 2)));
        element.style.setProperty("--cover-drift", `${(distance * 16).toFixed(2)}px`);
      });
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
    function measure() { needsMeasure = true; schedule(); }
    const resize = typeof ResizeObserver === "function" ? new ResizeObserver(measure) : null;
    resize?.observe(main);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    pointerMedia.addEventListener("change", measure);
    main.addEventListener("load", measure, true);
    main.addEventListener("toggle", measure, true);
    document.fonts?.ready.then(() => { if (alive) measure(); });
    measure();
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      revealObserver?.disconnect();
      resize?.disconnect();
      animations.forEach(animation => animation.cancel());
      covers.forEach(element => element.style.removeProperty("--cover-drift"));
      navLinks.forEach(({ link }) => link.removeAttribute("aria-current"));
      root.style.removeProperty("--reading-progress");
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      pointerMedia.removeEventListener("change", measure);
      main.removeEventListener("load", measure, true);
      main.removeEventListener("toggle", measure, true);
    };
  }, [routeKey, reduced]);
}

export function ReadingProgress({ visible = true }) {
  return visible ? <div className="reading-progress" aria-hidden="true"><span /></div> : null;
}
