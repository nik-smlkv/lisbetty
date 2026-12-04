import { useRef, useState } from "react";
import "./website-case-gallery.css";

const previewSrc = image => `/assets/${image.preview ?? image.file}`;

function relativePosition(index, active, count, direction) {
  if (count < 3) return index - active;
  const forward = (index - active + count) % count;
  if (forward === count / 2) return -direction * forward;
  return forward > count / 2 ? forward - count : forward;
}

export function WebsiteCaseGallery({ images }) {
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
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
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
    const offset = x / (event.currentTarget.clientWidth * .82);
    setDrag(Math.max(-1, Math.min(1, offset)) * (atEdge ? .22 : 1));
  }

  function finishDrag(event) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    gesture.current = null;
    setDrag(null);
    if (event.type !== "pointerup" || !start.horizontal) return;
    const distance = event.clientX - start.x;
    if (Math.abs(distance) >= Math.min(64, event.currentTarget.clientWidth * .16)) {
      move(distance < 0 ? 1 : -1);
    }
  }

  return (
    <section className="website-case-slider" aria-label="Галерея проекта" aria-roledescription="карусель">
      <div className="website-case-gallery-viewport" tabIndex={0} role="group" aria-label="Слайды проекта"
        aria-keyshortcuts="ArrowLeft ArrowRight Home End" style={{ "--gallery-active-ratio": activeRatio }}
        data-cursor="none" data-dragging={drag !== null} onKeyDown={onKeyDown} onPointerDown={startDrag} onPointerMove={updateDrag}
        onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}>
        <div className="website-case-gallery-track">
          {images.map((image, index) => {
            const position = relativePosition(index, active, images.length, direction) + (drag ?? 0);
            const depth = Math.min(Math.abs(position), 2);
            const ratio = image.width / image.height;
            const sideScale = Math.min(1, (ratio / activeRatio) ** .75);
            const scale = 1 - (1 - sideScale) * Math.min(depth, 1);
            return (
              <div className="website-case-gallery-slide" key={image.file} role="group" aria-roledescription="слайд"
                aria-label={`${index + 1} из ${images.length}`} aria-hidden={active !== index} style={{
                  "--gallery-image-ratio": ratio,
                  "--slide-x": `${position * (82 + (1 - scale) * 16)}%`,
                  "--slide-depth": `${depth * -30}cqw`,
                  "--slide-angle": `${Math.max(-1, Math.min(1, position)) * 34}deg`,
                  "--slide-scale": scale * (1 - depth * .1),
                  "--slide-opacity": Math.max(0, Math.min(1, (1 - depth) / .4)),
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
      <p className="visually-hidden" role="status">{images[active].alt}</p>
    </section>
  );
}
