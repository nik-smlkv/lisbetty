import { sitePath } from "./site-path.js";
import { useState } from "react";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { CaseBlocks, CaseImage, ImageViewer, RichText } from "./SmartHomePage.jsx";
import data from "./cases/pro.json";
import "./pro.css";

export const PRO_PATH = "/cases/pro";

export function ProPage() {
  const [selectedImage, setSelectedImage] = useState(null);

  return (
    <main className="case-page page-width pro-case" aria-labelledby="case-title">
      <header className="case-intro">
        <div className="case-title-line">
          <h1 id="case-title">{data.title}</h1>
          <span className="case-type">Mobile App</span>
        </div>
        <p className="case-subtitle">{data.subtitle}</p>
        <div className="case-intro-grid">
          <RichText className="case-rich pro-source-note" html={data.description} />
          <dl className="case-facts">
            <div><dt>Период</dt><dd>{data.period.split(/(\([^)]*\))/g).map((part, index) => part.startsWith("(") ? <span className="case-period-duration" key={index}>{part}</span> : part)}</dd></div>
            <div><dt>Команда</dt><dd>{data.team}</dd></div>
            <div><dt>Направления</dt><dd>{data.tags.join(", ")}</dd></div>
          </dl>
        </div>
      </header>

      <div className="case-cover"><CaseImage image={data.cover} onOpen={setSelectedImage} priority /></div>

      <div className="pro-reading-layout">
      <nav className="case-contents" aria-label="Разделы кейса Про">
        {data.sections.map((section, index) => (
          <a href={"#" + section.id} key={section.id}>{index < 5 ? `0${index + 1}. ` : ""}{section.label}</a>
        ))}
      </nav>


      <div className="pro-reading-body">
      {data.sections.map(section => (
        <section className={`case-chapter pro-section${["launch", "outcome"].includes(section.id) ? " case-result" : ""}`} id={section.id} key={section.id} aria-labelledby={section.id + "-heading"}>
          <header className="case-chapter-heading">
            <h2 id={section.id + "-heading"} dangerouslySetInnerHTML={{ __html: section.title }} />
          </header>
          <div className="case-content">
            <CaseBlocks blocks={section.blocks} onOpen={setSelectedImage} />
          </div>
        </section>
      ))}

      </div>
      </div>

      <section className="case-ending pro-ending" aria-label="Следующий проект">
        <a className="case-next-project" href={sitePath("/cases/sopen-park")}>
          <span className="case-next-project-label">Следующий проект <ArrowRightIcon size={20} aria-hidden="true" /></span>
          <span className="case-next-project-card">
            <span className="case-next-project-copy"><strong>Sopen Park</strong></span>
            <span className="pro-next-project-artwork"><img src="/assets/sopen-card.webp" alt="" loading="lazy" decoding="async" /></span>
          </span>
        </a>
      </section>
      {selectedImage ? <ImageViewer image={selectedImage} onClose={() => setSelectedImage(null)} /> : null}
    </main>
  );
}
