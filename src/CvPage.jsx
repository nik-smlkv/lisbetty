import { sitePath } from "./site-path.js";
import { useEffect, useRef, useState } from "react";
import { copyText } from "./HomeChrome.jsx";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { cvIdentity, cvContactDetails, cvDownload, cvAbout, cvExperience, cvEducation, cvTraining, cvSkillGroups } from "./cv-data.js";
import "./cv.css";

function CvEmail({ email }) {
  const [state, setState] = useState("idle");
  const timer = useRef();
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; clearTimeout(timer.current); }; }, []);
  const copy = async () => {
    clearTimeout(timer.current);
    try { await copyText(email); if (alive.current) setState("copied"); }
    catch { if (alive.current) setState("failed"); }
    if (alive.current) timer.current = setTimeout(() => setState("idle"), 2200);
  };
  return <><button className="cv-copy-email" type="button" onClick={copy} aria-label={`Скопировать email: ${email}`}>
    {state === "copied" ? "Скопировано" : state === "failed" ? "Повторить копирование" : email}
  </button><span className="visually-hidden" role="status">{state === "copied" ? "Email скопирован" : state === "failed" ? "Не удалось скопировать email" : ""}</span></>;
}

function compactPeriod(period) {
  return period.replace(/сентябрь/gi, "сент.").replace(/апрель/gi, "апр.").replace(/январь/gi, "янв.").replace(/май/gi, "май");
}
function compactDuration(duration) {
  return duration.replace(/года?/gu, "г.").replace(/месяецев|месяцев|месяца|месяц/gu, "мес.");
}

function ExperienceEntry({ job }) {
  const { role, company, logo, href, location, period, duration, description, highlights } = job;

  return (
    <article className="cv-job">
      <header className="cv-job-header">
        <div className="cv-job-identity">
          <div>
          <h3>{role}</h3>
          <p className="cv-company">
            {logo ? <span className="cv-company-icon" aria-hidden="true"><img src={logo} alt="" width="18" height="18" /></span> : null}
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {company}<ArrowUpRightIcon size={13} aria-hidden="true" />
              </a>
            ) : company}
            {location ? <span className="cv-company-location"> · {location}</span> : null}
          </p>
          </div>
        </div>
        <p className="cv-period" aria-label={`${period}, ${duration}`}>{compactPeriod(period)} · {compactDuration(duration)}</p>
      </header>
      {description ? <p className="cv-company-description">{description}</p> : null}
      <ul className="cv-highlights">
        {highlights.map(highlight => <li key={highlight}>{highlight}</li>)}
      </ul>
    </article>
  );
}

function EducationEntry({ entry, showLogo = true }) {
  return (
    <article className="cv-education-entry">
      <h3>{entry.title} <span>({entry.period})</span></h3>
      <p className="cv-school">{showLogo && entry.logo ? <img src={entry.logo} alt="" width="16" height="16" /> : null}{entry.school}{entry.location ? ` | ${entry.location}` : ""}</p>
      {entry.note ? <p className="cv-education-note">{entry.note}</p> : null}
    </article>
  );
}

export function CvPage() {
  return (
    <main className="cv-page page-width" aria-labelledby="cv-name">
      <section className="cv-intro" aria-labelledby="cv-name">
        <div className="cv-heading">
          <h1 id="cv-name">{cvIdentity.name}</h1>
          <p className="cv-identity">
            <span>{cvIdentity.role}</span>
            <span className="cv-location">{cvIdentity.location}</span>
          </p>
        </div>
        <a className="cv-download" href={cvDownload.href} download={cvDownload.filename}>
          Скачать PDF
        </a>
        <dl className="cv-contact-details" aria-label="Контакты">
          {cvContactDetails.map(({ label, href, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {label === "Email" ? <CvEmail email={value} /> : <a href={sitePath(href)} target={/^https?:\/\//.test(href) ? "_blank" : undefined} rel="noopener noreferrer">
                  {value}
                </a>}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="cv-section" aria-labelledby="cv-about">
        <h2 id="cv-about">Обо мне</h2>
        <div className="cv-about">
          <p>{cvAbout.join(" ")}</p>
        </div>
      </section>

      <section className="cv-section" aria-labelledby="cv-experience">
        <h2 id="cv-experience">Опыт работы</h2>
        <div className="cv-experience">
          {cvExperience.map(job => <ExperienceEntry key={job.company} job={job} />)}
        </div>
      </section>

      <section className="cv-section" aria-labelledby="cv-education">
        <h2 id="cv-education">Образование</h2>
        <div className="cv-education">
          {cvEducation.map(entry => <EducationEntry key={entry.title} entry={entry} />)}
        </div>
      </section>

      <section className="cv-section" aria-labelledby="cv-training">
        <h2 id="cv-training">Дополни&shy;тельное обучение</h2>
        <div className="cv-education">
          {cvTraining.map(entry => <EducationEntry key={entry.title} entry={entry} showLogo={false} />)}
        </div>
      </section>

      <section className="cv-section" aria-labelledby="cv-skills">
        <h2 id="cv-skills">Навыки &amp; инструменты</h2>
        <dl className="cv-skill-groups">
          {cvSkillGroups.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
        </dl>
      </section>
    </main>
  );
}
