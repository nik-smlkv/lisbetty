import { useSyncExternalStore } from "react";
import { sitePath } from "./site-path.js";
import { ArrowDownIcon } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { WebsiteCaseGallery } from "./WebsiteCaseGallery.jsx";
import "./website-case.css";

const mobileGallery = window.matchMedia("(max-width: 700px)");
const isMobileGallery = () => mobileGallery.matches;
function subscribeToGallerySize(listener) {
  mobileGallery.addEventListener("change", listener);
  return () => mobileGallery.removeEventListener("change", listener);
}

export function WebsiteCasePage({ project, nextProject }) {
  const showSlider = useSyncExternalStore(subscribeToGallerySize, isMobileGallery);
  return (
    <main className="website-case" data-project={project.id} aria-labelledby="website-case-title">
      <section className="website-case-hero">
        <div className="website-case-hero-inner page-width">
          <a className="website-case-back" href={sitePath("/#portfolio")}>
            <ArrowLeftIcon size={20} aria-hidden="true" />Все проекты
          </a>
          <div className="website-case-heading">
            <h1 id="website-case-title">{project.headline}</h1>
            <a className="website-case-site" href={project.url} target="_blank" rel="noopener noreferrer">
              {project.domain}<ArrowUpRightIcon size={18} aria-hidden="true" />
            </a>
          </div>
          <div className="website-case-meta">
            <p>{project.summary}</p>
            <a href="#website-case-about" className="website-case-scroll" aria-label="О проекте">
              <ArrowDownIcon size={22} aria-hidden="true" />
            </a>
            <div className="website-case-company">
              {project.logo ? (
                <img className="website-case-logo" src={project.logo} alt={project.title} width={project.logoWidth ?? 74} height={project.logoHeight ?? 44} />
              ) : (
                <strong className="website-case-wordmark">{project.wordmark}</strong>
              )}
              {project.company && <small>{project.company}</small>}
            </div>
          </div>
        </div>
      </section>

      <section className="website-case-about page-width" id="website-case-about" aria-labelledby="website-case-about-title">
        <div className="website-case-copy">
          <div>
            <h2 id="website-case-about-title">О проекте</h2>
            <p>{project.description}</p>
          </div>
          <div>
            <h2>Моя роль</h2>
            <p>{project.role}</p>
          </div>
        </div>
        {showSlider ? <WebsiteCaseGallery images={project.gallery} /> : (
          <ul className="website-case-gallery" aria-label="Экраны и материалы проекта">
            {project.gallery.map(image => (
              <li className="website-case-gallery-card" key={image.file}>
                <div className="website-case-gallery-artwork">
                  <img src={`/assets/${image.file}`} alt={image.alt}
                    width={image.width} height={image.height} loading="lazy" decoding="async" />
                  {image.screen && <div className="dana-screen-plane" aria-hidden="true">
                    <img src={image.screen} alt="" loading="lazy" decoding="async" />
                  </div>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      {showSlider && nextProject && (
        <section className="website-case-next page-width" aria-label="Следующий проект">
          <a className="case-next-project" href={sitePath(nextProject.href)}>
            <span className="case-next-project-label">Следующий проект <ArrowRightIcon size={20} aria-hidden="true" /></span>
            <span className="case-next-project-card">
              <img src={nextProject.poster} alt="" loading="lazy" decoding="async" />
              <span className="case-next-project-copy"><strong>{nextProject.title}</strong></span>
            </span>
          </a>
        </section>
      )}
    </main>
  );
}
