"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { cancelSectionScroll, scrollToSection } from "./sectionNavigation";

type MobileMenuProps = {
  bookingUrl: string;
};

export default function MobileMenu({ bookingUrl }: MobileMenuProps) {
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function closeMenu() {
    toggleRef.current?.focus({ preventScroll: true });
    setIsOpen(false);
  }

  function navigateToSection(event: MouseEvent<HTMLAnchorElement>) {
    const hash = event.currentTarget.hash;
    if (!hash) return;

    event.preventDefault();
    closeMenu();

    window.requestAnimationFrame(() => {
      scrollToSection(hash);
    });
  }

  useEffect(() => {
    if (!isOpen) return;

    const root = document.documentElement;
    const desktop = window.matchMedia("(min-width: 960px)");

    cancelSectionScroll();
    // Keep the page and the toggle in place when the scrollbar disappears.
    const scrollbarWidth = window.innerWidth - root.clientWidth;
    root.style.setProperty("--menu-scrollbar", `${scrollbarWidth}px`);
    root.classList.add("mobile-menu-open");
    const background = document.querySelectorAll<HTMLElement>(
      "main:not([inert]), footer:not([inert]), .whatsapp-float:not([inert]), .site-header .brand:not([inert]), .skip-link:not([inert])",
    );
    background.forEach((element) => { element.inert = true; });

    if (navigationRef.current) navigationRef.current.scrollTop = 0;
    toggleRef.current?.focus({ preventScroll: true });

    function handleKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = [
        toggleRef.current,
        ...Array.from(
          navigationRef.current?.querySelectorAll<HTMLElement>("a[href]") ?? [],
        ),
      ].filter((element): element is HTMLElement => Boolean(element));

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setIsOpen(false);
    }

    document.addEventListener("keydown", handleKeydown);
    desktop.addEventListener("change", closeOnDesktop);

    return () => {
      document.removeEventListener("keydown", handleKeydown);
      desktop.removeEventListener("change", closeOnDesktop);
      background.forEach((element) => { element.inert = false; });
      root.classList.remove("mobile-menu-open");
      root.style.removeProperty("--menu-scrollbar");
    };
  }, [isOpen]);

  return (
    <div className={`mobile-menu${isOpen ? " is-open" : ""}`}>
      <button
        className="mobile-menu-toggle"
        ref={toggleRef}
        type="button"
        aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        onClick={() => (isOpen ? closeMenu() : setIsOpen(true))}
      >
        <span className="mobile-menu-icon" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      <nav
        id="mobile-navigation"
        ref={navigationRef}
        aria-label="Navegação mobile"
        aria-hidden={!isOpen}
        inert={!isOpen}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
      >
        <a
          className="mobile-menu-brand"
          href="#inicio"
          aria-label="Renata Dias — início"
          onClick={navigateToSection}
        >
          <img
            src="/optimized/rd.webp"
            alt=""
            width="420"
            height="291"
          />
        </a>

        <div className="mobile-menu-content">
          <p className="mobile-menu-kicker">Navegue pelo site</p>
          <div className="mobile-menu-links">
            <a href="#servicos" onClick={navigateToSection}><span>Serviços</span></a>
            <a href="#resultado" onClick={navigateToSection}><span>Resultados</span></a>
            <a href="#sobre" onClick={navigateToSection}><span>Sobre</span></a>
            <a href="#localizacao" onClick={navigateToSection}><span>Localização</span></a>
            <a href="#duvidas" onClick={navigateToSection}><span>Dúvidas</span></a>
          </div>
        </div>

        <a
          className="mobile-menu-cta"
          href={bookingUrl}
          target="_blank"
          rel="noreferrer"
          onClick={closeMenu}
        >
          Agendar online
        </a>

        <p className="mobile-menu-note">Atendimento com hora marcada</p>
      </nav>
    </div>
  );
}
