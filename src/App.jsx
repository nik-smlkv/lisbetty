import { sitePath } from "./site-path.js";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { EnvelopeSimpleIcon } from "@phosphor-icons/react/dist/csr/EnvelopeSimple";
import { LinkedinLogoIcon } from "@phosphor-icons/react/dist/csr/LinkedinLogo";
import { ListIcon } from "@phosphor-icons/react/dist/csr/List";
import { PauseIcon } from "@phosphor-icons/react/dist/csr/Pause";
import { PlayIcon } from "@phosphor-icons/react/dist/csr/Play";
import { SpotifyLogoIcon } from "@phosphor-icons/react/dist/csr/SpotifyLogo";
import { TelegramLogoIcon } from "@phosphor-icons/react/dist/csr/TelegramLogo";
import { TextAaIcon } from "@phosphor-icons/react/dist/csr/TextAa";
import { XIcon } from "@phosphor-icons/react/dist/csr/X";
import "@fontsource-variable/oswald";
import { CvPage } from "./CvPage.jsx";
import { SmartHomePage, SMART_HOME_PATH, getSmartHomeScenario } from "./SmartHomePage.jsx";
import { CryptifyPage, CRYPTIFY_PATH } from "./CryptifyPage.jsx";
import { ProPage, PRO_PATH } from "./ProPage.jsx";
import { MotionToggle, ReadingProgress, prefersReducedMotion, useMotionSystem, usePortfolioNavigation } from "./motion.jsx";
import { HomeHeader, HomeContacts, copyText } from "./HomeChrome.jsx";
import { AnimatedHeadline, HomeAtmosphere, HomeIntro, SelectionFrame } from "./HomeMotion.jsx";
import { WebsiteCasePage } from "./WebsiteCasePage.jsx";
import { publishIfcc, websiteCases } from "./website-cases.js";
import "./home.css";

const cvPath = "/cv";
const email = "egribovskaya484@gmail.com";
const spotify = "https://open.spotify.com/track/3qhlB30KknSejmIvZZLjOD";
const caseUrl = "https://app.notion.com/p/";

const linkedin = { label: "LinkedIn", href: "https://www.linkedin.com/in/elizaveta-gribovskaya-a89780232/", icon: LinkedinLogoIcon };
const telegram = { label: "Telegram", href: "https://t.me/lisbetttyy", icon: TelegramLogoIcon };
const contactLinks = [telegram, linkedin];

const projects = [
  { id: "smart", title: "Smart Home", path: "3f3b5d7501c380cea584f89233cc18af", href: SMART_HOME_PATH, phone: true, motion: true,
    category: "PropTech · Mobile", description: "Приложение для жителей ЖК: домофон, камеры, платежи и обращения в управляющую компанию", number: "01",
    poster: "/assets/smart-home-preview.webp", gif: "/assets/smart-home-preview.gif" },
  { id: "pro", title: "Про", path: "3b2b5d7501c380a0b5e3ca7492eef517", href: PRO_PATH, phone: true, motion: true, gif: "/assets/pro-motion.gif",
    category: "Проверка продукции · Mobile", description: "Приложение для мастеров и снабженцев: проверка изделий и заводских упаковок по штрихкоду", number: "02" },
  ...(publishIfcc ? [
    { id: "ifcc", title: "МФКЦ", href: "/cases/ifcc", poster: "/assets/ifcc-cover.png",
      category: "Real Estate · Web", description: "Сайт комплекса с навигацией по башням и панорамным обзором 360°", number: "03" },
  ] : []),
  { id: "cryptify", title: "Cryptify", href: CRYPTIFY_PATH, motion: true, gif: "/assets/cryptify-rocks-motion.gif", poster: "/assets/cryptify-last-frame.webp",
    category: "Fintech · Пет-проект", description: "Концепция финансового интерфейса: баланс, активы и динамика портфеля", number: "04" },
  { id: "dana", title: "Dana Mall", href: "/cases/dana-mall", poster: "/assets/dana-mockup-winter.png",
    category: "Retail · Web", description: "Цифровая витрина торгового центра Dana Mall", number: "05" },
  { id: "sopen", title: "Sopen Park", href: "/cases/sopen-park", motion: false, poster: "/assets/sopen-mockup-clean.png",
    category: "Real Estate · Web", description: "Сайт жилого комплекса с визуальным выбором квартир и поиском по параметрам", number: "03" },
];

const minskDate = new Intl.DateTimeFormat("ru-BY", {
  timeZone: "Europe/Minsk", day: "numeric", month: "short", year: "numeric",
});
const minskTime = new Intl.DateTimeFormat("ru-BY", {
  timeZone: "Europe/Minsk", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});

function ExternalLink({ children, ...props }) {
  return <a {...props} target="_blank" rel="noopener noreferrer">{children}</a>;
}

function Header({ isCvPage, isCasePage }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef(null);
  const isInnerPage = isCvPage || isCasePage;

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleEscape(event) {
    if (event.key === "Escape" && menuOpen) {
      closeMenu();
      menuToggle.current?.focus();
    }
  }

  return (
    <header className={`site-header page-width${isCasePage ? " case-header" : ""}`} id="top" onKeyDown={handleEscape}>
      <a className="site-name" href={sitePath(isInnerPage ? "/" : "#top")} onClick={closeMenu}>Elizaveta Gribovskaya</a>
      <button type="button" className="menu-toggle" ref={menuToggle} aria-controls="site-navigation"
        aria-expanded={menuOpen} aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
        onClick={() => setMenuOpen(open => !open)}>
        {menuOpen ? <XIcon size={22} aria-hidden="true" /> : <ListIcon size={22} aria-hidden="true" />}
      </button>
      <nav className="site-navigation" id="site-navigation" aria-label="Основная навигация" data-open={menuOpen}>
        <a href={sitePath(isInnerPage ? "/#portfolio" : "#portfolio")} onClick={closeMenu}>Портфолио</a>
        <a href={sitePath(cvPath)} aria-current={isCvPage ? "page" : undefined} onClick={closeMenu}>CV</a>
        <a href={sitePath(isInnerPage ? "/#contacts" : "#contacts")} onClick={closeMenu}>Контакты</a>
      </nav>
      <ExternalLink className="spotify" href={spotify} aria-label="Djo — End of Beginning, открыть в Spotify">
        <SpotifyLogoIcon size={22} weight="fill" aria-hidden="true" />
        <span>Djo — End of Beginning</span>
        <ArrowUpRightIcon size={11} aria-hidden="true" />
      </ExternalLink>
    </header>
  );
}

function HeroEmail() {
  const [copyState, setCopyState] = useState("idle");
  const resetTimer = useRef(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; window.clearTimeout(resetTimer.current); };
  }, []);
  async function copyEmail() {
    window.clearTimeout(resetTimer.current);
    try {
      await copyText(email);
      if (!alive.current) return;
      setCopyState("copied");
    } catch {
      if (!alive.current) return;
      setCopyState("error");
    }
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopyState("idle"), 2200);
  }
  const emailLabel = <>{email.split("@")[0]}<wbr />@{email.split("@")[1]}</>;
  return <>
    <button className="home-hero-email" type="button" onClick={copyEmail}
      data-copy-state={copyState} aria-label={`Скопировать email: ${email}`}>
      <span className="home-hero-email-measure" aria-hidden="true">{emailLabel}</span>
      <span className="home-hero-email-label" aria-hidden="true">
        {copyState === "copied" ? "Скопировано" : copyState === "error" ? "Попробуйте ещё раз" : emailLabel}
      </span>
    </button>
    <span className="visually-hidden" role="status">
      {copyState === "copied" ? "Email скопирован" : copyState === "error" ? "Не удалось скопировать email" : ""}
    </span>
  </>;
}

function VideoGreeting() {
  const [expanded, setExpanded] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(37);
  const [currentTime, setCurrentTime] = useState(0);
  const [buffering, setBuffering] = useState(false);
  const [playbackError, setPlaybackError] = useState(false);
  const [showPoster, setShowPoster] = useState(true);
  const [scrolledPast, setScrolledPast] = useState(false);
  const portrait = useRef(null);
  const video = useRef(null);
  const poster = "/assets/liza-greeting.webp";
  const remaining = Math.ceil(Math.max(0, duration - currentTime));
  const timeLabel = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  const progress = Math.min(1, currentTime / duration);
  const playbackStarted = playing || currentTime > 0;
  const floating = scrolledPast && playbackStarted;

  useEffect(() => {
    if (!playbackStarted) return;
    const anchor = portrait.current;
    const header = anchor.closest(".home-shell").querySelector(".home-header");
    let frame = 0;

    function updatePosition() {
      frame = 0;
      setScrolledPast(anchor.getBoundingClientRect().top <= header.offsetHeight + 8);
    }

    function onViewportChange() {
      if (!frame) frame = requestAnimationFrame(updatePosition);
    }

    updatePosition();
    window.addEventListener("scroll", onViewportChange, { passive: true });
    window.addEventListener("resize", onViewportChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onViewportChange);
      window.removeEventListener("resize", onViewportChange);
    };
  }, [playbackStarted]);

  function togglePlayback() {
    const player = video.current;
    if (player.paused) {
      setPlaybackError(false);
      player.play().catch(error => {
        if (error.name !== "AbortError") setPlaybackError(true);
      });
    } else {
      player.pause();
    }
  }

  function finishPlayback({ currentTarget }) {
    setPlaying(false);
    setBuffering(false);
    setShowPoster(true);
    setScrolledPast(false);
    setCurrentTime(0);
    currentTarget.currentTime = 0;
  }

  return <aside className="home-video-message" aria-label="Видеоприветствие Лизы">
    <div className="home-portrait" ref={portrait}>
      <div className="home-video-player" data-floating={floating}>
        <video ref={video} src="/assets/liza-greeting.mp4" poster={poster}
          preload="metadata" playsInline aria-label="Видеоприветствие Елизаветы Грибовской"
          onLoadedMetadata={({ currentTarget }) => {
            if (Number.isFinite(currentTarget.duration) && currentTarget.duration > 0) setDuration(currentTarget.duration);
          }}
          onTimeUpdate={({ currentTarget }) => setCurrentTime(currentTarget.currentTime)}
          onPlay={({ currentTarget }) => {
            setPlaying(true);
            setBuffering(currentTarget.readyState < 3);
          }}
          onPlaying={() => {
            setBuffering(false);
            setShowPoster(false);
          }}
          onWaiting={() => setBuffering(true)} onPause={() => setPlaying(false)} onEnded={finishPlayback} />
        {showPoster && <img className="home-video-poster" src={poster} alt="" />}
        <span className="home-video-progress" data-active={playing || currentTime > 0}
          data-buffering={playing && buffering} data-start={currentTime === 0}
          style={{ "--video-progress": `${progress * 100}%` }} aria-hidden="true" />
        <button className="home-video-play" type="button" aria-label={playing ? "Поставить видео на паузу" : "Воспроизвести видеоприветствие"}
          data-playing={playing} onClick={togglePlayback}>
          {playing ? <PauseIcon size={20} weight="fill" aria-hidden="true" /> : <PlayIcon size={20} weight="fill" aria-hidden="true" />}
        </button>
        {floating && <span className="home-video-floating-time" aria-hidden="true">{timeLabel}</span>}
        <span className="visually-hidden" role="status">{playbackError ? "Видео не удалось воспроизвести. Попробуйте ещё раз." : ""}</span>
      </div>
    </div>
    <div className="home-video-side" data-expanded={expanded}>
      <div className="home-video-controls">
        <span className="home-video-duration" aria-label={`Осталось ${remaining} сек.`}>{timeLabel}</span>
        <button type="button" className="home-transcript-toggle" aria-expanded={expanded}
          aria-controls="home-video-transcript" aria-label={expanded ? "Скрыть транскрипцию" : "Показать транскрипцию"}
          title="Транскрипция" onClick={() => setExpanded(open => !open)}>
          <TextAaIcon size={19} aria-hidden="true" />
        </button>
      </div>
      <div className="home-transcript-reveal" id="home-video-transcript" aria-hidden={!expanded} inert={!expanded}>
        <div className="home-transcript-clip">
        <div className="home-video-transcript">
        <p>Привет, меня зовут Лиза, я продуктовый дизайнер. Я люблю задавать много вопросов. Мне важно понять, что пытается сделать человек, где ему неудобно и почему. Из этого уже складывается решение.</p>
        <p>В приложении Smart Home я выяснила, что жители чаще открывают дверь ключами, потому что домофон в приложении долго искать. Поэтому я вынесла его в настраиваемый быстрый доступ. Я провела два раунда тестов и проверила, что участники находят нужные функции и понимают, как настроить экран под себя. Об этом кейсе я рассказала ниже, в своём портфолио.</p>
        </div>
        </div>
      </div>
    </div>
  </aside>;
}

function Hero({ headlineActive = true }) {
  const [frameReady, setFrameReady] = useState(false);
  const handleFrameReady = useCallback(() => setFrameReady(true), []);
  return (
    <section className="home-hero home-width" aria-labelledby="intro-heading">
      <h1 className="home-title" id="intro-heading" lang="en">
        <SelectionFrame className="home-title-frame" active={headlineActive} onReady={handleFrameReady}>
          <AnimatedHeadline active={headlineActive && frameReady} />
        </SelectionFrame>
      </h1>
      <div className="home-hero-meta">
        <HeroEmail />
        <span className="home-hero-region">Минск, Беларусь</span>
      </div>
      <div className="home-introduction">
        <div className="home-positioning">
          <p className="home-description">Продуктовый дизайнер с 5+&nbsp;годами в дизайне интерфейсов, 1+&nbsp;год из них — в продукте. Специализируюсь на Web- и Mobile-продуктах в сфере PropTech (Real Estate), есть пет-проект в Fintech. Проектирую фичи end-to-end, активно использую AI-инструменты для ускорения процессов и улучшаю ключевые метрики через гипотезы и быстрые итерации.</p>
        </div>
        <div className="home-personal">
          <VideoGreeting />
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project }) {
  const card = useRef(null);
  const video = useRef(null);
  const previewActive = useRef(false);
  const previewGeneration = useRef(0);
  const gifBlob = useRef(null);
  const gifObjectUrl = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [gifUrl, setGifUrl] = useState(null);
  const { id, title, path, href, phone, motion, poster, gif } = project;
  const Link = href && !project.external ? "a" : ExternalLink;

  useEffect(() => () => {
    previewActive.current = false;
    previewGeneration.current += 1;
    if (gifObjectUrl.current) URL.revokeObjectURL(gifObjectUrl.current);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onVisibility = () => { if (document.hidden) stopPreview(); };
    const visibility = new IntersectionObserver(entries => {
      if (!entries[0]?.isIntersecting && previewActive.current) stopPreview();
    });
    if (card.current) visibility.observe(card.current);
    const update = () => {
      if (media.matches || document.documentElement.dataset.motion === "reduced") stopPreview();
    };
    media.addEventListener("change", update);
    window.addEventListener("portfolio:motion-change", update);
    window.addEventListener("blur", stopPreview);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      visibility.disconnect();
      media.removeEventListener("change", update);
      window.removeEventListener("portfolio:motion-change", update);
      window.removeEventListener("blur", stopPreview);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Fetch before pointer entry, so hovering never starts the network request.
  function prepareGif() {
    if (!gifBlob.current) {
      gifBlob.current = fetch(gif).then(response => {
        if (!response.ok) throw new Error("Preview unavailable");
        return response.blob();
      }).catch(error => {
        gifBlob.current = null;
        throw error;
      });
    }
    return gifBlob.current;
  }

  useEffect(() => {
    if (!motion) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)
        || !window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches
        || prefersReducedMotion()) return;
      if (gif) prepareGif().catch(() => {});
      else if (video.current) {
        video.current.preload = "auto";
        video.current.load();
      }
      observer.disconnect();
    }, { rootMargin: "900px 0px" });
    if (card.current) observer.observe(card.current);
    return () => observer.disconnect();
  }, [gif, motion]);

  async function startPreview(event) {
    if (!motion || event.pointerType !== "mouse"
      || !window.matchMedia("(any-hover: hover) and (any-pointer: fine)").matches
      || window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || document.documentElement.dataset.motion === "reduced") return;
    previewActive.current = true;
    if (gif) {
      const generation = ++previewGeneration.current;
      try {
        const blob = await prepareGif();
        if (!previewActive.current || generation !== previewGeneration.current) return;
        // A fresh object URL restarts the GIF; the downloaded bytes are reused.
        gifObjectUrl.current = URL.createObjectURL(blob);
        setGifUrl(gifObjectUrl.current);
      } catch {
        gifBlob.current = null;
      }
    } else {
      video.current.play().catch(() => {});
    }
  }

  function stopPreview() {
    previewActive.current = false;
    previewGeneration.current += 1;
    video.current?.pause();
    setPlaying(false);
    setGifUrl(null);
    if (gifObjectUrl.current) URL.revokeObjectURL(gifObjectUrl.current);
    gifObjectUrl.current = null;
  }

  return (
    <Link ref={card} className={`project-card project-${id}`} href={href ? sitePath(href) : caseUrl + path} aria-label={`${title} — ${project.description}${href ? "" : ", кейс в Notion, новая вкладка"}`} data-cursor="project"
      onPointerEnter={startPreview} onPointerLeave={stopPreview}>
      <div className={phone ? "project-media phone-media" : "project-media"}>
        <div className={`project-artwork${playing ? " is-preview-playing" : ""}${gif && playing ? " is-gif-playing" : ""}`}>
          <div className="project-screen">
          <img className="project-poster" src={poster || `/assets/${id}-card.webp`} alt="" loading="lazy" decoding="async" />
          {id === "dana" && <div className="dana-screen-plane"><img src="/assets/dana-screen.png" alt="" loading="lazy" /></div>}
          {gifUrl ? <img key={gifUrl} className={`project-gif${playing ? " is-playing" : ""}`} src={gifUrl} alt="" aria-hidden="true"
            onLoad={event => { if (previewActive.current && event.currentTarget.src === gifObjectUrl.current) setPlaying(true); }} /> : null}
          {motion && !gif ? (
            <video ref={video} src={`/assets/${id}-motion.mp4`} preload="none" muted loop playsInline
              className={playing ? "is-playing" : ""}
              onPlaying={event => {
                if (!previewActive.current) { stopPreview(); return; }
                setPlaying(!event.currentTarget.paused);
              }} aria-hidden="true" />
          ) : null}
        </div>
      </div>
      </div>
      <div className="home-project-heading">
        <h2>{title}</h2>
        <p>{project.description}</p>
      </div>
    </Link>
  );
}

function Portfolio() {
  return (
    <section className="home-portfolio home-width" id="portfolio" aria-label="Портфолио">
      <div className="home-project-list">
        {projects.map(project => <ProjectCard key={project.id} project={project} />)}
      </div>
    </section>
  );
}

const HOME_INTRO_KEY = "liza-portfolio:home-intro-v4";
function HomePage() {
  const [showIntro, setShowIntro] = useState(() => {
    if (prefersReducedMotion() || (location.hash && location.hash !== "#top")) return false;
    if (new URLSearchParams(location.search).get("intro") === "1") return true;
    try { return sessionStorage.getItem(HOME_INTRO_KEY) !== "seen"; } catch { return true; }
  });
  const finishIntro = useCallback(() => {
    try { sessionStorage.setItem(HOME_INTRO_KEY, "seen"); } catch { /* Still usable without storage. */ }
    setShowIntro(false);
  }, []);

  return <div className="home-shell" data-intro={showIntro ? "playing" : "complete"}>
    <HomeAtmosphere />
    <div className="home-content" inert={showIntro || undefined}>
      <HomeHeader />
      <div id="main-content" tabIndex={-1}>
        <main><Hero headlineActive={!showIntro} /><Portfolio /></main>
      </div>
      <HomeContacts />
    </div>
    {showIntro && <HomeIntro onComplete={finishIntro} />}
  </div>;
}

function LocalClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let timer;

    function tick() {
      const time = new Date();
      setNow(time);
      timer = window.setTimeout(tick, 1000 - time.getMilliseconds());
    }

    tick();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="site-footer" aria-label="Местное время в Минске">
      <span>Minsk, Belarus</span>
      <time dateTime={now.toISOString()}>{minskDate.format(now)} · {minskTime.format(now)}</time>
      <MotionToggle />
    </div>
  );
}

function ContactChannels() {
  return (
    <nav className="contact-channels" aria-label="Каналы связи">
      {contactLinks.map(({ label, href, icon: Icon }) => (
        <ExternalLink key={label} href={href}>
          <Icon size={16} aria-hidden="true" />
          {label}
        </ExternalLink>
      ))}
      <a href={`mailto:${email}`} aria-label={`Почта (${email})`}>
        <EnvelopeSimpleIcon size={16} aria-hidden="true" />
        Почта
      </a>
    </nav>
  );
}

function Contacts() {
  return (
    <footer className="contacts page-width" id="contacts" aria-labelledby="contact-heading">
      <div className="contact-body">
        <p className="availability">Open to work</p>
        <h2 id="contact-heading">Есть проект<br /> или вопросы?</h2>
        <p className="contact-note">Обсудим продукт, команду или новую роль</p>
        <a className="contact-email" href={`mailto:${email}`}>{email}<ArrowUpRightIcon size={22} aria-hidden="true" /></a>
        <ContactChannels />
      </div>
      <LocalClock />
    </footer>
  );
}

function CaseBackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => setVisible(window.scrollY >= window.innerHeight * 2);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (              <div className="case-back-top-wrap" data-visible={visible} inert={!visible}>
                <a className="case-back-top" href="#main-content" onClick={(event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduced";
                    document.getElementById("main-content")?.focus({ preventScroll: true });
                    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
                  }} aria-label="Вернуться к началу кейса">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </a>
              </div>);
}

export function App() {
  const { pathname, routeKey } = usePortfolioNavigation();
  useMotionSystem(routeKey);
  const isCvPage = pathname === cvPath;
  const scenario = getSmartHomeScenario(pathname, window.location.hash);
  const isProPage = pathname === PRO_PATH;
  const isCryptifyPage = pathname === CRYPTIFY_PATH;
  const websiteCase = websiteCases[pathname];
  const nextProject = websiteCase ? projects[(projects.findIndex(project => project.href === pathname) + 1) % projects.length] : null;
  const isCasePage = Boolean(websiteCase) || isCryptifyPage || isProPage || pathname === SMART_HOME_PATH || Boolean(scenario);
  const isHomePage = !isCvPage && !isCasePage;

  useEffect(() => {
    document.title = `${isCvPage ? "CV — " : websiteCase ? websiteCase.title + " — " : isCryptifyPage ? "Cryptify — " : isProPage ? "Про — " : isCasePage ? (scenario ? scenario.title + " — Smart Home — " : "Smart Home — ") : ""}Елизавета Грибовская`;
  }, [isCvPage, isCasePage, isProPage, isCryptifyPage, websiteCase, scenario]);

  return (
    <>
      <a className="skip-link" href="#main-content">К содержанию</a>
      <ReadingProgress visible={isCasePage} />
      {isHomePage ? <HomePage key="home" /> : isCvPage ? (
        <div className="home-shell cv-shell" key="cv">
          <HomeAtmosphere />
          <div className="home-content">
            <HomeHeader currentPage="cv" />
            <div id="main-content" tabIndex={-1}><CvPage /></div>
            <HomeContacts />
          </div>
        </div>
      ) : (
        <div className="home-shell case-shell" key={routeKey}>
          <HomeAtmosphere />
          <div className="home-content">
            <HomeHeader currentPage="case" />
            <div id="main-content" tabIndex={-1}>
              {websiteCase ? <WebsiteCasePage project={websiteCase} nextProjectCard={<ProjectCard project={nextProject} />} /> : isCryptifyPage ? <CryptifyPage /> : isProPage ? <ProPage /> : <SmartHomePage scenario={scenario} />}
              <CaseBackToTop />
            </div>
            <HomeContacts />
          </div>
        </div>
      )}
    </>
  );
}
