import { sitePath } from "./site-path.js";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { PlusIcon } from "@phosphor-icons/react/dist/csr/Plus";
import { SpotifyLogoIcon } from "@phosphor-icons/react/dist/csr/SpotifyLogo";
import { KineticText } from "./HomeMotion.jsx";
import "./home-chrome.css";

const EMAIL = "egribovskaya484@gmail.com";
const SPOTIFY = "https://open.spotify.com/track/3qhlB30KknSejmIvZZLjOD";
const minskTime = new Intl.DateTimeFormat("ru-BY", {
  timeZone: "Europe/Minsk", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});

export function HomeHeader({ currentPage = "home" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => typeof window !== "undefined" && window.scrollY > 64);
  const [desktop, setDesktop] = useState(() => typeof window !== "undefined" && window.matchMedia("(min-width: 801px)").matches);
  const [overDarkHero, setOverDarkHero] = useState(false);
  const header = useRef(null);
  const menuDialog = useRef(null);
  const actions = useRef(null);
  const toggle = useRef(null);
  const navigation = useRef(null);
  const inlineMenu = desktop && !scrolled;
  const menuVisible = inlineMenu || menuOpen;
  const mobileMenuOpen = !desktop && menuOpen;
  const wasInline = useRef(inlineMenu);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 801px)");
    const update = () => setDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let frame = 0;
    const hero = header.current?.parentElement?.querySelector('.website-case-hero');
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 64);
      if (hero) setOverDarkHero(hero.getBoundingClientRect().bottom > header.current.offsetHeight / 2);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (wasInline.current === inlineMenu) return;
    wasInline.current = inlineMenu;
    setMenuOpen(false);
    // Keep keyboard focus on a visible control when the header changes modes.
    if (inlineMenu && document.activeElement === toggle.current) {
      navigation.current?.querySelector("a")?.focus({ preventScroll: true });
    } else if (!inlineMenu && navigation.current?.contains(document.activeElement)) {
      toggle.current?.focus({ preventScroll: true });
    }
  }, [inlineMenu]);

  useEffect(() => {
    if (!menuOpen || inlineMenu) return;
    const onPointerDown = event => {
      const container = mobileMenuOpen ? menuDialog.current : actions.current;
      if (container?.contains(event.target)) return;
      const target = event.target instanceof Element ? event.target : null;
      const clickedControl = target?.closest("a, button, input, select, textarea, summary, [tabindex]");
      const focusWasInMenu = actions.current?.contains(document.activeElement);
      setMenuOpen(false);
      if (focusWasInMenu && !clickedControl) toggle.current?.focus({ preventScroll: true });
    };
    const onKeyDown = event => {
      if (event.key === "Tab" && mobileMenuOpen) {
        const links = menuDialog.current?.querySelectorAll(".home-brand, .home-menu-toggle, .home-menu a");
        const first = links?.[0];
        const last = links?.[links.length - 1];
        const active = document.activeElement;
        const atEdge = event.shiftKey ? active === first : active === last;
        if (first && last && (atEdge || !menuDialog.current.contains(active))) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
      if (event.key !== "Escape") return;
      event.preventDefault();
      setMenuOpen(false);
      toggle.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, inlineMenu, mobileMenuOpen]);

  const closeFromLink = event => {
    setMenuOpen(false);
    if (!inlineMenu && (event.currentTarget.target === "_blank" || event.metaKey || event.ctrlKey)) {
      toggle.current?.focus({ preventScroll: true });
    }
  };

  return (
    <header ref={header} className="home-header" id="top" data-over-dark-hero={overDarkHero} data-scrolled={scrolled}
      data-inline-menu={inlineMenu} data-mobile-menu-open={mobileMenuOpen}>
      <div className="home-header-fixed">
        <div className="home-header-inner home-width" ref={menuDialog} role={mobileMenuOpen ? "dialog" : undefined}
          aria-modal={mobileMenuOpen || undefined} aria-label={mobileMenuOpen ? "Меню сайта" : undefined}>
          <a className="home-brand" href={sitePath("/#top")} aria-label="Елизавета Грибовская — начало страницы" onClick={closeFromLink}>
            <span>Elizaveta</span><span>Gribovskaya</span>
          </a>
          <div className="home-header-actions" ref={actions} data-menu-open={menuOpen}>
            <span className="home-status"><span className="home-status-dot" aria-hidden="true" />Open to work</span>
            <button type="button" className="home-menu-toggle" ref={toggle}
              aria-expanded={menuOpen} aria-controls="home-navigation"
              aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
              onClick={() => setMenuOpen(open => !open)}>
              <span>{menuOpen ? "Close" : "Menu"}</span><PlusIcon size={16} aria-hidden="true" />
            </button>
            <nav className="home-menu" id="home-navigation" ref={navigation} aria-label="Основная навигация"
              data-open={menuVisible} aria-hidden={!menuVisible} inert={!menuVisible}>
              <a className="home-menu-mobile-home" href={sitePath("/#top")} onClick={closeFromLink}>Главная</a>
              <a href={sitePath("/#portfolio")} onClick={closeFromLink}>Портфолио</a>
              <a href={sitePath("/cv")} aria-current={currentPage === "cv" ? "page" : undefined} onClick={closeFromLink}>CV</a>
              <a href={sitePath(currentPage === "case" ? "#contacts" : currentPage === "cv" ? "/cv#contacts" : "/#contacts")} onClick={closeFromLink}>Контакты</a>
              <div className="home-menu-meta">
                <div className="home-menu-location">
                  <span>Минск, Беларусь</span>
                  <a className="home-menu-track" href={SPOTIFY} target="_blank" rel="noopener noreferrer"
                    title="Djo — End of Beginning" aria-label="Djo — End of Beginning, открыть в Spotify"
                    onClick={closeFromLink}>
                    <SpotifyLogoIcon size={17} weight="fill" aria-hidden="true" />
                    <span>Djo<span className="home-menu-track-full"> — End of Beginning</span></span>
                  </a>
                </div>
                <div className="home-menu-contacts">
                  <a href={`mailto:${EMAIL}`} onClick={closeFromLink}>{EMAIL}</a>
                  {contactRows.map(({ label, value, href }) => (
                    <a key={label} href={href} target="_blank" rel="noopener noreferrer" onClick={closeFromLink}>
                      {label === "Telegram" ? value : label}<ArrowUpRightIcon size={13} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}

function HomeClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer;
    const tick = () => {
      const time = new Date();
      setNow(time);
      timer = window.setTimeout(tick, 1000 - time.getMilliseconds());
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="home-clock" aria-label="Местное время в Минске">
      <span>Минск, Беларусь</span>
      <time dateTime={now.toISOString()}>{minskTime.format(now)}</time>
    </div>
  );
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return; }
    catch { /* Fall back for browsers that deny the asynchronous clipboard API. */ }
  }
  const previousFocus = document.activeElement;
  const input = document.createElement("textarea");
  input.value = text;
  input.readOnly = true;
  input.setAttribute("aria-hidden", "true");
  input.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none;width:1px;height:1px;";
  document.body.appendChild(input);
  input.select();
  try {
    if (!document.execCommand("copy")) throw new Error("Clipboard unavailable");
  } finally {
    input.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  }
}

const contactRows = [
  { label: "Telegram", value: "@lisbetttyy", href: "https://t.me/lisbetttyy" },
  { label: "LinkedIn", value: "Elizaveta Gribovskaya", href: "https://www.linkedin.com/in/elizaveta-gribovskaya-a89780232/" },
];

export function HomeContacts() {
  const [copyState, setCopyState] = useState("idle");
  const resetTimer = useRef(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; window.clearTimeout(resetTimer.current); };
  }, []);

  const copyEmail = async () => {
    window.clearTimeout(resetTimer.current);
    try {
      await copyText(EMAIL);
      if (alive.current) setCopyState("copied");
    } catch {
      if (alive.current) setCopyState("failed");
    }
    if (alive.current) resetTimer.current = window.setTimeout(() => setCopyState("idle"), 4000);
  };

  return (
    <footer className="home-contacts home-width" id="contacts" aria-labelledby="home-contact-heading">
      <h2 className="home-contact-title" id="home-contact-heading">
        <KineticText className="home-contact-title-line">ЕСТЬ ПРОЕКТ?</KineticText>
        <KineticText className="home-contact-title-line home-contact-title-line-end">ОБСУДИМ</KineticText>
      </h2>
      <div className="home-contact-grid">
        <div className="home-contact-intro">
          <p>Обсудим продукт,<br />команду или новую роль</p>
        </div>
        <div className="home-contact-list">
          <button type="button" className="home-contact-row home-contact-row-email" onClick={copyEmail}
            aria-label={copyState === "copied" ? "Email скопирован" : `Скопировать email: ${EMAIL}`}>
            <span className="home-contact-info">
              <span className="home-contact-label">Email</span>
              <span className="home-contact-value home-email-value">{copyState === "copied" ? "Скопировано" : copyState === "failed" ? "Не удалось скопировать — повторить" : EMAIL}</span>
            </span>
          </button>
          <p className="visually-hidden" role="status" aria-live="polite">
            {copyState === "copied" ? "Email скопирован." : copyState === "failed" ? "Не удалось скопировать. Выделите адрес и скопируйте вручную." : ""}
          </p>
          {contactRows.map(({ label, value, href }) => (
            <a className="home-contact-row" key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Открыть ${label}, новая вкладка`}>
              <div className="home-contact-info">
                <span className="home-contact-label">{label}</span>
                <span className="home-contact-value">{value}</span>
              </div>
              <span className="home-contact-open" aria-hidden="true"><ArrowUpRightIcon size={30} /></span>
            </a>
          ))}
        </div>
      </div>
      <div className="home-footer-bottom">
        <HomeClock />
      </div>
    </footer>
  );
}
