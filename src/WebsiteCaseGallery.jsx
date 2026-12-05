import { useEffect, useRef, useState } from "react";
import "./website-case-gallery.css";

const previewSrc = image => `/assets/${image.preview ?? image.file}`;
const wrap = (index, count) => ((index % count) + count) % count;
const bufferedSlides = 4;

function GalleryPhoto({ image, decorative = false }) {
  return (
    <div className="website-case-gallery-slide-artwork" style={{ "--gallery-image-ratio": image.width / image.height }}>
      <img src={previewSrc(image)} alt={decorative ? "" : image.alt} width={image.width} height={image.height}
        decoding="async" draggable={false} />
      {image.screen && <div className="dana-screen-plane" aria-hidden="true">
        <img src={image.previewScreen ?? image.screen} alt="" decoding="async" draggable={false} />
      </div>}
    </div>
  );
}

export function WebsiteCaseGallery({ images }) {
  const [position, setPosition] = useState(0);
  const gesture = useRef(null);
  const track = useRef(null);
  const count = images.length;
  const active = wrap(position, count);
  const current = images[active];
  const tallestRatio = Math.min(...images.map(({ width, height }) => width / height));
  // Keep the track continuous across the wrap and during consecutive swipes.
  const slots = Array.from({ length: 2 * bufferedSlides + 1 }, (_, index) => position + index - bufferedSlides);

  useEffect(() => {
    const sources = new Set(images.flatMap(image => [previewSrc(image), image.previewScreen ?? image.screen].filter(Boolean)));
    sources.forEach(src => {
      const photo = new Image();
      photo.fetchPriority = "low";
      photo.src = src;
      photo.decode().catch(() => {});
    });
  }, [images]);

  function move(step) {
    setPosition(index => index + step);
  }

  function moveTo(target) {
    setPosition(index => index + target - wrap(index, count));
  }

  function onKeyDown(event) {
    if (gesture.current) return;
    switch (event.key) {
      case "ArrowLeft": move(-1); break;
      case "ArrowRight": move(1); break;
      case "Home": moveTo(0); break;
      case "End": moveTo(count - 1); break;
      default: return;
    }
    event.preventDefault();
  }

  function startSwipe(event) {
    if (!event.isPrimary || event.button !== 0) return;
    gesture.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      lastX: event.clientX, lastTime: event.timeStamp, velocity: 0,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function dragSwipe(event) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    const x = Math.abs(event.clientX - start.x);
    const y = Math.abs(event.clientY - start.y);

    if (!start.axis) {
      if (Math.max(x, y) < 6) return;
      if (y > x * 1.25) {
        start.axis = "vertical";
        return;
      }
      if (x < y * 1.1) return;
      start.axis = "horizontal";
      const viewport = event.currentTarget.getBoundingClientRect();
      const activeSlot = track.current.children[bufferedSlides];
      const center = activeSlot.getBoundingClientRect();
      start.offset = center.left + (center.width - viewport.width) / 2 - viewport.left;
      start.step = activeSlot.nextElementSibling.getBoundingClientRect().left - center.left;
      track.current.dataset.dragging = "";
    }

    if (start.axis === "horizontal") {
      const distance = event.clientX - start.x;
      const offset = Math.max(-start.step, Math.min(start.step, start.offset + distance));
      track.current.style.transform = `translate3d(calc(-1 * var(--gallery-position) * var(--gallery-step) + ${offset}px), 0, 0)`;
      if (event.clientX !== start.lastX) {
        start.velocity = (event.clientX - start.lastX) / Math.max(1, event.timeStamp - start.lastTime);
        start.lastX = event.clientX;
        start.lastTime = event.timeStamp;
      }
    }
  }

  function finishSwipe(event) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    if (start.axis === "horizontal") {
      // Commit the last dragged position before restoring the snap transition.
      track.current.getBoundingClientRect();
      delete track.current.dataset.dragging;
      track.current.style.removeProperty("transform");
    }
    if (event.type !== "pointerup" || start.axis === "vertical") return;

    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (!start.axis && Math.abs(x) <= Math.abs(y)) return;
    const distance = x + (start.offset ?? 0);
    const threshold = Math.min(38, (start.step ?? event.currentTarget.clientWidth) * .14);
    const flick = Math.abs(x) >= 14 && event.timeStamp - start.lastTime < 90
      && Math.sign(x) * start.velocity > .25;
    if (Math.abs(distance) >= threshold || flick) move((flick ? x : distance) < 0 ? 1 : -1);
  }

  return (
    <section className="website-case-slider" aria-label="Галерея проекта" aria-roledescription="карусель">
      <div className="website-case-gallery-viewport" tabIndex={0} role="group" aria-label="Слайды проекта"
        aria-keyshortcuts="ArrowLeft ArrowRight Home End" style={{ "--gallery-tallest-ratio": tallestRatio }}
        onKeyDown={onKeyDown} onPointerDown={startSwipe} onPointerMove={dragSwipe} onPointerUp={finishSwipe}
        onPointerCancel={finishSwipe} onLostPointerCapture={finishSwipe}>
        <div className="website-case-gallery-track" ref={track} style={{ "--gallery-position": position }}>
          {slots.map(slot => (
            <div className="website-case-gallery-slot" key={slot} style={{ "--gallery-slot": slot }}
              aria-hidden={slot !== position || undefined}>
              <GalleryPhoto image={images[wrap(slot, count)]} decorative={slot !== position} />
            </div>
          ))}
        </div>
      </div>
      <p className="visually-hidden" role="status">{current.alt}</p>
    </section>
  );
}
