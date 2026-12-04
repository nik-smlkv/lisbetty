import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./motion.jsx";
import "./website-case-gallery.css";

const previewSrc = image => `/assets/${image.preview ?? image.file}`;
const wrap = (index, count) => ((index % count) + count) % count;
const nearbySlots = [-3, -2, -1, 0, 1, 2, 3];

export function WebsiteCaseGallery({ images }) {
  const [active, setActive] = useState(0);
  const track = useRef(null);
  const position = useRef(0);
  const destination = useRef(0);
  const frame = useRef(0);
  const gesture = useRef(null);
  const reduced = useReducedMotion();
  const count = images.length;
  const tallestRatio = Math.min(...images.map(({ width, height }) => width / height));

  function paint(value) {
    position.current = value;
    track.current?.style.setProperty("--gallery-position", value);
  }

  function stopFrame() {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function snap(slot) {
    stopFrame();
    const from = position.current;
    const nearest = Math.round(from);
    const target = Math.max(nearest - 2, Math.min(nearest + 2, slot));
    destination.current = target;
    setActive(target);

    const remaining = target - from;
    if (reduced || Math.abs(remaining) < .001) {
      paint(target);
      return;
    }
    const duration = Math.min(320, 155 + Math.abs(remaining) * 145);
    let startTime;
    function tick(time) {
      startTime ??= time;
      const progress = Math.min(1, (time - startTime) / duration);
      const ease = 1 - (1 - progress) ** 3;
      paint(progress === 1 ? target : from + remaining * ease);
      frame.current = progress < 1 ? requestAnimationFrame(tick) : 0;
    }
    frame.current = requestAnimationFrame(tick);
  }

  function select(index) {
    const slot = destination.current;
    const forward = wrap(index - slot, count);
    snap(slot + (forward > count / 2 ? forward - count : forward));
  }

  function onKeyDown(event) {
    const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (step) snap(destination.current + step);
    else if (event.key === "Home" || event.key === "End") select(event.key === "Home" ? 0 : count - 1);
    else return;
    event.preventDefault();
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    gesture.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      time: event.timeStamp, width: event.currentTarget.clientWidth, horizontal: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function updateDrag(event) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (!start.horizontal) {
      if (Math.max(Math.abs(x), Math.abs(y)) < 8) return;
      if (Math.abs(y) >= Math.abs(x)) { gesture.current = null; return; }
      stopFrame();
      start.horizontal = true;
      start.position = position.current;
      start.anchor = destination.current;
      setActive(Math.round(start.position));
      event.currentTarget.dataset.dragging = "true";
    }

    start.pending = start.position - Math.max(-1, Math.min(1, x / (start.width * .35)));
    if (!frame.current) frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      paint(start.pending);
    });
  }

  function finishDrag(event) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    if (!start.horizontal) return;
    delete event.currentTarget.dataset.dragging;
    stopFrame();
    paint(start.pending);

    const distance = event.clientX - start.x;
    const speed = Math.abs(distance) / Math.max(1, event.timeStamp - start.time);
    const swipe = Math.abs(distance) >= Math.min(52, start.width * .14) || (Math.abs(distance) >= 18 && speed > .35);
    const step = event.type === "pointerup" && swipe ? (distance < 0 ? 1 : -1) : 0;
    snap(start.anchor + step);
  }

  return (
    <section className="website-case-slider" aria-label="Галерея проекта" aria-roledescription="карусель">
      <div className="website-case-gallery-viewport" tabIndex={0} role="group" aria-label="Слайды проекта"
        aria-keyshortcuts="ArrowLeft ArrowRight Home End" style={{ "--gallery-tallest-ratio": tallestRatio }}
        data-cursor="none" onKeyDown={onKeyDown} onPointerDown={startDrag} onPointerMove={updateDrag}
        onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}>
        <div className="website-case-gallery-track" ref={track}>
          {nearbySlots.map(offset => {
            const slot = active + offset;
            const index = wrap(slot, count);
            const image = images[index];
            return (
              <div className="website-case-gallery-slide" key={slot} role="group" aria-roledescription="слайд"
                aria-label={`${index + 1} из ${count}`} aria-hidden={offset !== 0}
                style={{ "--gallery-image-ratio": image.width / image.height, "--gallery-slot": slot }}>
                <div className="website-case-gallery-slide-artwork">
                  <img src={previewSrc(image)} alt={image.alt} width={image.width} height={image.height}
                    fetchPriority={offset === 0 ? "auto" : "low"} decoding="async" draggable={false} />
                  {image.screen && <div className="dana-screen-plane" aria-hidden="true">
                    <img src={image.previewScreen ?? image.screen} alt="" decoding="async" draggable={false} />
                  </div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <p className="visually-hidden" role="status">{images[wrap(active, count)].alt}</p>
    </section>
  );
}
