import { useEffect, useRef, useState } from "react";
import "./website-case-gallery.css";

const previewSrc = image => `/assets/${image.preview ?? image.file}`;
const wrap = (index, count) => ((index % count) + count) % count;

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
  const [active, setActive] = useState(0);
  const gesture = useRef(null);
  const count = images.length;
  const current = images[active];
  const tallestRatio = Math.min(...images.map(({ width, height }) => width / height));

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
    setActive(index => wrap(index + step, count));
  }

  function onKeyDown(event) {
    switch (event.key) {
      case "ArrowLeft": move(-1); break;
      case "ArrowRight": move(1); break;
      case "Home": setActive(0); break;
      case "End": setActive(count - 1); break;
      default: return;
    }
    event.preventDefault();
  }

  function startSwipe(event) {
    if (!event.isPrimary || event.button !== 0) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishSwipe(event) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    if (event.type !== "pointerup") return;

    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) <= Math.abs(y)) return;
    const distance = Math.abs(x);
    const speed = distance / Math.max(1, event.timeStamp - start.time);
    const threshold = Math.min(52, event.currentTarget.clientWidth * .14);
    if (distance >= threshold || (distance >= 18 && speed > .35)) move(x < 0 ? 1 : -1);
  }

  return (
    <section className="website-case-slider" aria-label="Галерея проекта" aria-roledescription="карусель">
      <div className="website-case-gallery-viewport" tabIndex={0} role="group" aria-label="Слайды проекта"
        aria-keyshortcuts="ArrowLeft ArrowRight Home End" style={{ "--gallery-tallest-ratio": tallestRatio }}
        onKeyDown={onKeyDown} onPointerDown={startSwipe} onPointerUp={finishSwipe}
        onPointerCancel={finishSwipe} onLostPointerCapture={finishSwipe}>
        <div className="website-case-gallery-side website-case-gallery-side--previous" aria-hidden="true">
          <GalleryPhoto image={images[wrap(active - 1, count)]} decorative />
        </div>
        <GalleryPhoto key={current.file} image={current} />
        <div className="website-case-gallery-side website-case-gallery-side--next" aria-hidden="true">
          <GalleryPhoto image={images[wrap(active + 1, count)]} decorative />
        </div>
      </div>
      <p className="visually-hidden" role="status">{current.alt}</p>
    </section>
  );
}
