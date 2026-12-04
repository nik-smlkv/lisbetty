import { useId, useRef, useState } from "react";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import "./website-case-gallery.css";

const previewSrc = image => `/assets/${image.preview ?? image.file}`;

function relativePosition(index, active, count, direction) {
  if (count < 3) return index - active;
  const forward = (index - active + count) % count;
  if (forward === count / 2) return -direction * forward;
  return forward > count / 2 ? forward - count : forward;
}

export function WebsiteCaseGallery({ images }) {
  const slidesId = useId();
  const [{ index: active, direction }, setSelection] = useState({ index: 0, direction: 1 });
  const [drag, setDrag] = useState(null);
  const gesture = useRef(null);
  const last = images.length - 1;
  const wraps = images.length > 2;
  const activeRatio = images[active].width / images[active].height;

  function move(direction) {
    setSelection(current => {
      const step = current.index + direction;
      const index = wraps ? (step + images.length) % images.length : Math.max(0, Math.min(last, step));
      return index === current.index ? current : { index, direction };
    });
  }

  function select(index) {
    setSelection(current => {
      if (index === current.index) return current;
      const offset = relativePosition(index, current.index, images.length, current.direction);
      return { index, direction: Math.sign(offset) };
    });
  }

  function onKeyDown(event) {
    switch (event.key) {
      case "ArrowLeft": move(-1); break;
      case "ArrowRight": move(1); break;
      case "Home": select(0); break;
      case "End": select(last); break;
      default: return;
    }
    event.preventDefault();
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const slide = event.target.closest("[data-slide-index]");
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false, slide };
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
      start.horizontal = true;
    }
    const atEdge = !wraps && ((active === 0 && x > 0) || (active === last && x < 0));
    const offset = x / (event.currentTarget.clientWidth * .32);
    setDrag(Math.max(-1, Math.min(1, offset)) * (atEdge ? .22 : 1));
  }

  function finishDrag(event) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    setDrag(null);
    if (event.type !== "pointerup") return;
    const distance = event.clientX - start.x;
    if (!start.horizontal) {
      if (start.slide && Math.hypot(distance, event.clientY - start.y) < 8) select(Number(start.slide.dataset.slideIndex));
    } else if (Math.abs(distance) >= Math.min(64, event.currentTarget.clientWidth * .16)) {
      move(distance < 0 ? 1 : -1);
    }
  }

  return (
    <section className="website-case-slider" aria-label="Галерея проекта" aria-roledescription="карусель">
      <div className="website-case-gallery-viewport" tabIndex={0} role="group" aria-label="Слайды проекта"
        data-cursor="none" data-dragging={drag !== null} onKeyDown={onKeyDown} onPointerDown={startDrag} onPointerMove={updateDrag}
        onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}>
        <div className="website-case-gallery-track" id={slidesId}>
          {images.map((image, index) => {
            const position = relativePosition(index, active, images.length, direction) + (drag ?? 0);
            const depth = Math.min(Math.abs(position), 2);
            const ratio = image.width / image.height;
            const sideScale = Math.min(1, (ratio / activeRatio) ** .75);
            const scale = 1 - (1 - sideScale) * Math.min(depth, 1);
            return (
              <div className="website-case-gallery-slide" key={image.file} role="group" aria-roledescription="слайд"
                aria-label={`${index + 1} из ${images.length}`} aria-hidden={active !== index} data-slide-index={index}
                data-offstage={depth >= 1.55} style={{
                  "--gallery-image-ratio": ratio,
                  "--slide-x": `${position * (45 + (1 - scale) * 24)}%`,
                  "--slide-depth": `${depth * -76}px`,
                  "--slide-angle": `${Math.max(-1, Math.min(1, position)) * 34}deg`,
                  "--slide-scale": scale * (1 - depth * .1),
                  "--slide-opacity": Math.max(0, Math.min(1, (1.55 - depth) / .55)),
                }}>
                <div className="website-case-gallery-slide-artwork">
                  <img src={previewSrc(image)} alt={image.alt} width={image.width} height={image.height}
                    loading="lazy" decoding="async" draggable={false} />
                  {image.screen && <div className="dana-screen-plane" aria-hidden="true">
                    <img src={image.previewScreen ?? image.screen} alt="" loading="lazy" decoding="async" draggable={false} />
                  </div>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="website-case-gallery-nav">
        <button type="button" className="website-case-gallery-arrow" aria-label="Предыдущий слайд" aria-controls={slidesId}
          aria-disabled={!wraps && active === 0} onClick={() => move(-1)}><CaretLeftIcon size={20} aria-hidden="true" /></button>
        <div className="website-case-gallery-thumbs" role="group" aria-label="Выбор слайда">
          {images.map((image, index) => (
            <button type="button" className="website-case-gallery-thumb" key={image.file} aria-controls={slidesId}
              aria-label={`Слайд ${index + 1}: ${image.alt}`} aria-current={active === index ? "true" : undefined}
              onClick={() => select(index)}>
              <img src={image.previewScreen ?? image.screen ?? previewSrc(image)} alt="" loading="lazy" decoding="async" draggable={false} />
            </button>
          ))}
        </div>
        <button type="button" className="website-case-gallery-arrow" aria-label="Следующий слайд" aria-controls={slidesId}
          aria-disabled={!wraps && active === last} onClick={() => move(1)}><CaretRightIcon size={20} aria-hidden="true" /></button>
      </div>
      <p className="visually-hidden" role="status">{images[active].alt}</p>
    </section>
  );
}
