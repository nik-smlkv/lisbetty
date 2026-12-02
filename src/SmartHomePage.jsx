import { sitePath } from "./site-path.js";
import { PaperclipIcon } from "@phosphor-icons/react/dist/csr/Paperclip";
import { useEffect, useRef, useState } from "react";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { MagnifyingGlassPlusIcon } from "@phosphor-icons/react/dist/csr/MagnifyingGlassPlus";
import { XIcon } from "@phosphor-icons/react/dist/csr/X";
import data from "./cases/smart-home.json";
import imageSurfaces from "./cases/smart-home-image-surfaces.json";
import { CaseDisclosure } from "./CaseDisclosure.jsx";
import { useReducedMotion } from "./motion.jsx";
import "./case.css";

export const SMART_HOME_PATH = "/cases/smart-home";

export const scenarioHref = id => sitePath(SMART_HOME_PATH + "/" + id);

export function getSmartHomeScenario(pathname, hash = "") {
  const id = pathname.startsWith(SMART_HOME_PATH + "/") ? pathname.slice(SMART_HOME_PATH.length + 1)
    : pathname === SMART_HOME_PATH ? hash.slice(1) : "";
  return data.scenarios.find(scenario => scenario.id === id) || null;
}

// This HTML is generated from the supplied Notion content with an explicit
// element/attribute allowlist. It never contains browser or form input.
export function RichText({ html, className = "case-rich" }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function CaseImage({ image, caption, onOpen, priority = false }) {
  const isPhoto = image.src.includes("/home-ux-test");
  const reducedMotion = useReducedMotion();
  return (
    <figure className={`case-figure${image.height > image.width * 1.35 ? " is-portrait" : ""}${isPhoto ? " is-photo" : ""}`}
      style={{ "--case-image-surface": image.surface || imageSurfaces[image.src] }}>
      <button className="case-image-button" type="button" onClick={() => onOpen(image)}
        aria-label={`Открыть изображение: ${image.alt}`}>
        <picture>
          {image.poster ? <source media="(prefers-reduced-motion: reduce)" srcSet={image.poster} /> : null}
          <img src={reducedMotion && image.poster ? image.poster : image.src} alt={image.alt} width={image.width} height={image.height}
            loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" />
        </picture>
        <span className="case-image-cue" aria-hidden="true"><MagnifyingGlassPlusIcon size={17} />Рассмотреть</span>
      </button>
      {isPhoto ? <PaperclipIcon className="case-photo-clip" size={54} aria-hidden="true" /> : null}
      {caption ? <figcaption><RichText html={caption} /></figcaption> : null}
    </figure>
  );
}

function ScenarioFolders({ items }) {
  return (
    <section className="case-scenario-folders" id="case-scenarios" aria-labelledby="case-scenarios-heading">
      <h3 className="case-stack-heading" id="case-scenarios-heading">Ключевые сценарии</h3>
      <ScenarioFolderGrid items={items} />
    </section>
  );
}

function ScenarioFolderGrid({ items }) {
  return (
    <div className="case-folder-grid">
      {items.map(({ id, title, cover }) => (
        <a className="case-glass-folder" href={scenarioHref(id)} key={id}>
          <span className="case-folder-back" aria-hidden="true" />
          <span className="case-folder-preview" aria-hidden="true">
            <img src={cover.poster || cover.src} alt="" loading="lazy" decoding="async" />
          </span>
          <span className="case-folder-glass" aria-hidden="true" />
          <span className="case-folder-label">
            <span>{title}</span>
            <ArrowRightIcon size={20} aria-hidden="true" />
          </span>
        </a>
      ))}
    </div>
  );
}

export function CaseBlocks({ blocks, onOpen }) {
  return blocks.map((block, index) => {
    const key = `${block.type}-${index}`;
    switch (block.type) {
      case "html":
        return <RichText key={key} html={block.html} className={/Как проверила изменения|Что показал тест|Что с гипотезой|UX-тест и результаты/.test(block.html) ? "case-rich case-result" : "case-rich"} />;
      case "image":
        return <CaseImage key={key} image={block.image} caption={block.caption} onOpen={onOpen} />;
      case "columns": {
        const hasMedia = block.columns.some(column => column.blocks.some(child => child.type === "image"));
        const hasLinks = block.columns.some(column => column.blocks.some(child => child.type === "scenario-link"));
        if (hasLinks) return <ScenarioFolders key={key} items={block.columns.flatMap(column => column.blocks.filter(child => child.type === "scenario-link"))} />;
        return (
          <div key={key} data-variant={block.variant} className={`case-columns${hasMedia ? " has-media" : ""}`}
            style={{ "--case-columns": block.columns.map(column => `minmax(0, ${column.ratio}fr)`).join(" ") }}>
            {block.columns.map((column, columnIndex) => (
              <div className="case-column" key={columnIndex}><CaseBlocks blocks={column.blocks} onOpen={onOpen} /></div>
            ))}
          </div>
        );
      }
      case "section":
        return (
          <section className={"case-section" + (block.variant === "hypotheses" ? " case-hypotheses" : "")} id={block.id} aria-labelledby={block.id + "-heading"} key={key}>
            <h3 id={block.id + "-heading"} dangerouslySetInnerHTML={{ __html: block.heading }} />
            <CaseBlocks blocks={block.blocks} onOpen={onOpen} />
          </section>
        );
      case "details":
        return (
          <CaseDisclosure summary={block.summary} key={key}>
            <CaseBlocks blocks={block.blocks} onOpen={onOpen} />
          </CaseDisclosure>
        );
      case "quote":
        return <blockquote className="case-quote" key={key}><CaseBlocks blocks={block.blocks} onOpen={onOpen} /></blockquote>;
      case "table":
        return (
          <div className="case-table-wrap" key={key}>
            <table className="case-table">
              {block.headerRow ? <thead><tr>{block.rows[0].map((cell, cellIndex) => <th scope="col" key={cellIndex}><RichText html={cell} /></th>)}</tr></thead> : null}
              <tbody>{block.rows.slice(block.headerRow ? 1 : 0).map((row, rowIndex) => (
                <tr key={rowIndex}>{row.map((cell, cellIndex) => {
                  const Cell = block.headerColumn && cellIndex === 0 ? "th" : "td";
                  return <Cell key={cellIndex} scope={Cell === "th" ? "row" : undefined}><RichText html={cell} /></Cell>;
                })}</tr>
              ))}</tbody>
            </table>
          </div>
        );
      case "scenario-link":
        return <ScenarioFolders key={key} items={[block]} />;
      default:
        return null;
    }
  });
}

export function ImageViewer({ image, onClose }) {
  const dialog = useRef(null);
  const animation = useRef(null);
  const closing = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [fullSize, setFullSize] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    if (!reducedMotion && element.animate) {
      animation.current = element.animate(
        [{ opacity: 0, transform: "translateY(12px) scale(.985)" }, { opacity: 1, transform: "translateY(0) scale(1)" }],
        { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" },
      );
    }
    return () => {
      animation.current?.cancel();
      element.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!reducedMotion) return;
    animation.current?.cancel();
    if (closing.current) onCloseRef.current();
  }, [reducedMotion]);

  const closeViewer = () => {
    if (closing.current) return;
    closing.current = true;
    const element = dialog.current;
    animation.current?.cancel();
    if (reducedMotion || !element.animate) { onCloseRef.current(); return; }
    animation.current = element.animate(
      [{ opacity: 1, transform: "translateY(0) scale(1)" }, { opacity: 0, transform: "translateY(8px) scale(.99)" }],
      { duration: 180, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" },
    );
    animation.current.onfinish = () => onCloseRef.current();
  };

  return (
    <dialog ref={dialog} className="case-viewer" aria-label={image.alt}
      onCancel={event => { event.preventDefault(); closeViewer(); }}
      onClick={event => { if (event.target === event.currentTarget) closeViewer(); }}>
      <div className="case-viewer-panel">
        <div className="case-viewer-toolbar">
          <button type="button" onClick={() => setFullSize(value => !value)} aria-pressed={fullSize}>{fullSize ? "По ширине экрана" : "Масштаб 100%"}</button>
          <button className="case-viewer-close" type="button" onClick={closeViewer} aria-label="Закрыть изображение"><XIcon size={24} aria-hidden="true" /></button>
        </div>
        <div className={`case-viewer-image${fullSize ? " is-full-size" : ""}${image.src.includes("/home-ux-test") ? " is-photo" : ""}`}
          style={{ "--case-image-surface": image.surface || imageSurfaces[image.full] }}>
          <picture>
            {image.poster ? <source media="(prefers-reduced-motion: reduce)" srcSet={image.poster} /> : null}
            <img src={reducedMotion && image.poster ? image.poster : image.full} alt={image.alt} width={image.width} height={image.height} />
          </picture>
        </div>
      </div>
    </dialog>
  );
}

export function CaseProcess({ steps }) {
  return (
    <ol className="case-process-summary" aria-label="Задача, решение и проверка">
      {steps.map(({ label, text }, index) => (
        <li className="case-process-step" key={label}>
          <span className="case-process-label"><span aria-hidden="true">0{index + 1}</span>{label}</span>
          <p>{text}</p>
        </li>
      ))}
    </ol>
  );
}

function ScenarioNavigation({ currentId }) {
  return (
    <nav className="case-scenario-navigation" aria-labelledby="other-scenarios-heading">
      <h2 id="other-scenarios-heading">Посмотреть другой сценарий</h2>
      <ScenarioFolderGrid items={data.scenarios.filter(scenario => scenario.id !== currentId)} />
    </nav>
  );
}

function CaseEnding() {
  return (
    <section className="case-ending" id="case-ending" aria-label="Следующий проект">
      <a className="case-next-project" href={sitePath("/cases/pro")}>
        <span className="case-next-project-label">Следующий проект <ArrowRightIcon size={20} aria-hidden="true" /></span>
        <span className="case-next-project-card">
          <span className="case-next-project-copy">
            <strong>ПРО</strong>
            <span>Расширение сценария проверки<br className="case-next-project-break" /> продукции в мобильном приложении</span>
          </span>
          <span className="case-next-project-phone" aria-hidden="true">
            <img src="/assets/pro-next-project.png" alt="" width="1600" height="1170" loading="lazy" />
          </span>
        </span>
      </a>
    </section>
  );
}

export function SmartHomePage({ scenario = null }) {
  const [selectedImage, setSelectedImage] = useState(null);

  if (scenario) {
    const [coverBlock, ...contentBlocks] = scenario.blocks;
    return (
      <main className="case-page page-width smart-home-case case-scenario-page" aria-labelledby="case-title">
        <header className="case-scenario-intro">
          <a className="case-back" href={sitePath(SMART_HOME_PATH + "#case-scenarios")}>
            <ArrowLeftIcon size={16} aria-hidden="true" />Все сценарии Smart Home
          </a>
          <div className="case-scenario-heading">
            <h1 id="case-title">{scenario.title.replaceAll(" и ", " и\u00a0")}</h1>
            <p className="case-scenario-description">{scenario.description}</p>
          </div>
          <div className="case-scenario-cover">
            <CaseImage image={coverBlock.image} caption={coverBlock.caption} onOpen={setSelectedImage} priority />
          </div>
        </header>
        <section className="case-content" id={scenario.id} aria-label={scenario.title}>
          <CaseBlocks blocks={contentBlocks} onOpen={setSelectedImage} />
        </section>
        <ScenarioNavigation currentId={scenario.id} />
        {selectedImage ? <ImageViewer image={selectedImage} onClose={() => setSelectedImage(null)} /> : null}
      </main>
    );
  }

  return (
    <main className="case-page page-width smart-home-case" aria-labelledby="case-title">
      <header className="case-intro">
        <div className="case-title-line">
          <h1 id="case-title">{data.title}</h1>
          <span className="case-type">Mobile App</span>
        </div>
        <p className="case-subtitle">{data.subtitle}</p>
        <div className="case-intro-grid">
          <p className="case-lead">{data.description}</p>
          <dl className="case-facts">
            <div><dt>Период</dt><dd>{data.period}</dd></div>
            <div><dt>Команда</dt><dd>{data.team}</dd></div>
            <div><dt>Направления</dt><dd>{data.tags.join(", ")}</dd></div>
            <div><dt>Кейс</dt><dd><a href={data.source} target="_blank" rel="noopener noreferrer">Notion<ArrowUpRightIcon size={14} aria-hidden="true" /></a></dd></div>
          </dl>
        </div>
      </header>

      <div className="case-cover"><CaseImage image={data.cover} onOpen={setSelectedImage} priority /></div>

      <div className="pro-reading-layout">
      <nav className="case-contents" aria-label="Разделы кейса Smart Home">
        <a href="#about-project">О продукте</a>
        <a href="#case-scenarios">Ключевые сценарии</a>
        <a href="#outcome">Итог</a>
        <a href="#next-steps">Что дальше</a>
      </nav>


      <div className="pro-reading-body">
      <section className="case-content case-overview" id="about-project" aria-label="О продукте и моём вкладе">
        <CaseBlocks blocks={data.overview.filter(block => !block.columns?.some(column => column.blocks.some(child => child.type === "scenario-link")))} onOpen={setSelectedImage} />
      </section>

      </div>
      </div>

      <div className="case-content smart-home-scenario-showcase">
        <ScenarioFolders items={data.scenarios} />
      </div>

      <section className="case-content case-outcome case-result" id="outcome" aria-label="Итог и следующие шаги">
        <CaseBlocks blocks={data.outcome} onOpen={setSelectedImage} />
      </section>
      <CaseEnding />
      {selectedImage ? <ImageViewer image={selectedImage} onClose={() => setSelectedImage(null)} /> : null}
    </main>
  );
}
