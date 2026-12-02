import { useState } from "react";
import { CaseBlocks, CaseImage, ImageViewer } from "./SmartHomePage.jsx";
import data from "./cases/cryptify.json";
import "./pro.css";

export const CRYPTIFY_PATH = "/cases/cryptify";

export function CryptifyPage() {
  const [selectedImage, setSelectedImage] = useState(null);

  return (
    <main className="case-page page-width pro-case cryptify-case" aria-labelledby="case-title">
      <header className="case-intro">
        <div className="case-title-line">
          <h1 id="case-title">Cryptify</h1>
          <span className="case-type">Mobile App</span>
        </div>
        <div className="case-intro-grid">
          <p className="case-lead">Учебный концепт мобильной криптобиржи</p>
          <dl className="case-facts">
            <div><dt>Роль</dt><dd>Единственный дизайнер</dd></div>
            <div><dt>Направления</dt><dd>UX-исследование, прототипирование, UI и юзабилити-тестирование</dd></div>
            <div>
              <dt>Кейс</dt>
              <dd><a href="https://www.behance.net/gallery/240894341/Cryptify-Crypto-Blockchain-Mobile-App-UI-UX" target="_blank" rel="noreferrer">Behance <span aria-hidden="true">↗</span></a></dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="case-cover"><CaseImage image={data.cover} onOpen={setSelectedImage} priority /></div>

      <div className="pro-reading-layout">
        <nav className="case-contents" aria-label="Разделы кейса Cryptify">
          {data.sections.map(({ id, label }) => <a href={"#" + id} key={id}>{label}</a>)}
        </nav>

        <div className="pro-reading-body">
          {data.sections.map(({ id, title, blocks }) => (
            <section className="case-chapter pro-section" id={id} key={id} aria-labelledby={id + "-heading"}>
              <header className="case-chapter-heading">
                <h2 id={id + "-heading"}>{title}</h2>
              </header>
              <div className="case-content">
                <CaseBlocks blocks={blocks} onOpen={setSelectedImage} />
              </div>
            </section>
          ))}
        </div>
      </div>
      {selectedImage && <ImageViewer image={selectedImage} onClose={() => setSelectedImage(null)} />}
    </main>
  );
}
