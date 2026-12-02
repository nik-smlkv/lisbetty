import { useEffect, useRef } from "react";
import { CaretDownIcon } from "@phosphor-icons/react/dist/csr/CaretDown";
import { useReducedMotion } from "./motion.jsx";

/** Native disclosure semantics, with a reversible, measured height transition. */
export function CaseDisclosure({ summary, children }) {
  const details = useRef(null);
  const content = useRef(null);
  const animation = useRef(null);
  const destination = useRef(false);
  const measuredContentHeight = useRef(0);
  const reducedMotion = useReducedMotion();

  const settle = () => {
    const element = details.current;
    animation.current?.cancel();
    animation.current = null;
    if (!element) return;
    element.open = destination.current;
    element.style.removeProperty("height");
    element.style.removeProperty("overflow");
    element.removeAttribute("data-expanding");
  };

  useEffect(() => {
    if (reducedMotion && animation.current) settle();
  }, [reducedMotion]);

  useEffect(() => {
    // A late-loading image or a viewport change must never remain clipped.
    const observer = new ResizeObserver(() => {
      const height = content.current.getBoundingClientRect().height;
      if (animation.current && Math.abs(height - measuredContentHeight.current) > 1) settle();
      measuredContentHeight.current = height;
    });
    observer.observe(content.current);
    return () => {
      observer.disconnect();
      animation.current?.cancel();
    };
  }, []);

  const toggle = event => {
    if (event.target.closest("a")) return;
    event.preventDefault();
    const element = details.current;
    const next = animation.current ? !destination.current : !element.open;
    const from = element.getBoundingClientRect().height;
    animation.current?.cancel();
    animation.current = null;
    destination.current = next;
    if (reducedMotion || !element.animate) { settle(); return; }

    element.style.removeProperty("height");
    // Measure both states; keep content mounted until the close finishes.
    element.open = next;
    const to = element.getBoundingClientRect().height;
    element.open = true;
    measuredContentHeight.current = content.current.getBoundingClientRect().height;
    element.style.height = `${from}px`;
    element.style.overflow = "hidden";
    element.dataset.expanding = String(next);
    const active = element.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: next ? 360 : 260,
      easing: "cubic-bezier(.22,1,.36,1)",
      fill: "forwards",
    });
    animation.current = active;
    active.onfinish = () => { if (animation.current === active) settle(); };
  };

  return (
    <details className="case-details" ref={details}>
      <summary onClick={toggle}><span dangerouslySetInnerHTML={{ __html: summary }} /><CaretDownIcon size={20} aria-hidden="true" /></summary>
      <div className="case-details-content" ref={content}>{children}</div>
    </details>
  );
}
