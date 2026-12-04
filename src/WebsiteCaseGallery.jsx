import { useId, useRef, useState } from "react";
import { CaretLeftIcon } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { CaretRightIcon } from "@phosphor-icons/react/dist/csr/CaretRight";
import "./website-case-gallery.css";

const previewSrc = image => `/assets/${image.preview ?? image.file}`;

export function WebsiteCaseGallery({ images }) {
  const slidesId = useId();
  const [active, setActive] = useState(0);
  const [drag, setDrag] = useState(null);
  const gesture = useRef(null);
  const last = images.length - 1;

  const move = direction => setActive(index => Math.max(0, Math.min(last, index + direction)));

  function onKeyDown(event) {
    switch (event.key) {
      case "ArrowLeft": move(-1); break;
      case "ArrowRight": move(1); break;
      case "Home": setActive(0); break;
      case "End": setActive(last); break;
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
    const atEdge = (active === 0 && x > 0) || (active === last && x < 0);
    const width = event.currentTarget.clientWidth;
    setDrag(Math.max(-width, Math.min(width, x)) * (atEdge ? .22 : 1));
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
    <section className="website-case-slider" aria-label="Экраны проекта" aria-roledescription="карусель">
      <div className="website-case-gallery-heading">
        <h2>Экраны проекта</h2>
        <span aria-hidden="true">{String(active + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
      </div>
      <div className="website-case-gallery-viewport" tabIndex={0} role="group" aria-label="Слайды проекта"
        data-cursor="none" data-dragging={drag !== null} onKeyDown={onKeyDown} onPointerDown={startDrag} onPointerMove={updateDrag}
        onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}>
        <div className="website-case-gallery-track" id={slidesId} style={{ "--slide-index": active, "--slide-drag": `${drag ?? 0}px` }}>
          {images.map((image, index) => (
            <div className="website-case-gallery-slide" key={image.file} role="group" aria-roledescription="слайд"
              aria-label={`${index + 1} из ${images.length}`} aria-hidden={active !== index}>
              <div className="website-case-gallery-slide-artwork" style={{ "--gallery-image-ratio": image.width / image.height }}>
                <img src={previewSrc(image)} alt={image.alt} width={image.width} height={image.height}
                  loading="lazy" decoding="async" draggable={false} />
                {image.screen && <div className="dana-screen-plane" aria-hidden="true">
                  <img src={image.previewScreen ?? image.screen} alt="" loading="lazy" decoding="async" draggable={false} />
                </div>}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="website-case-gallery-nav">
        <button type="button" className="website-case-gallery-arrow" aria-label="Предыдущий слайд" aria-controls={slidesId}
          aria-disabled={active === 0} onClick={() => move(-1)}><CaretLeftIcon size={20} aria-hidden="true" /></button>
        <div className="website-case-gallery-thumbs" role="group" aria-label="Выбор слайда">
          {images.map((image, index) => (
            <button type="button" className="website-case-gallery-thumb" key={image.file} aria-controls={slidesId}
              aria-label={`Слайд ${index + 1}: ${image.alt}`} aria-current={active === index ? "true" : undefined}
              onClick={() => setActive(index)}>
              <img src={image.previewScreen ?? image.screen ?? previewSrc(image)} alt="" loading="lazy" decoding="async" draggable={false} />
            </button>
          ))}
        </div>
        <button type="button" className="website-case-gallery-arrow" aria-label="Следующий слайд" aria-controls={slidesId}
          aria-disabled={active === last} onClick={() => move(1)}><CaretRightIcon size={20} aria-hidden="true" /></button>
      </div>
      <p className="visually-hidden" role="status">Слайд {active + 1} из {images.length}. {images[active].alt}</p>
    </section>
  );
}
