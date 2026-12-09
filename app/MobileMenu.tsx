"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { scrollToSection } from "./sectionNavigation";

type MobileMenuProps = {
  bookingUrl: string;
};

export default function MobileMenu({ bookingUrl }: MobileMenuProps) {
  const toggleRef = useRef<HTMLButtonElement>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function closeMenu(returnFocus = false) {
    setIsOpen(false);
    if (returnFocus) {
      window.requestAnimationFrame(() =>
        toggleRef.current?.focus({ preventScroll: true }),
      );
    }
  }

  function navigateToSection(event: MouseEvent<HTMLAnchorElement>) {
    const hash = event.currentTarget.hash;
    if (!hash) return;

    event.preventDefault();
    document.documentElement.classList.remove("mobile-menu-open");
    document.body.classList.remove("mobile-menu-open");
    closeMenu(true);

    window.requestAnimationFrame(() => {
      scrollToSection(hash);
    });
  }

  useEffect(() => {
    if (!isOpen) return;

    const root = document.documentElement;
    const body = document.body;
    const desktop = window.matchMedia("(min-width: 960px)");

    root.classList.add("mobile-menu-open");
    body.classList.add("mobile-menu-open");

    const focusFrame = window.requestAnimationFrame(() => {
      navigationRef.current?.querySelector<HTMLAnchorElement>("a[href]")?.focus();
    });

    function handleKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu(true);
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
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeydown);
      desktop.removeEventListener("change", closeOnDesktop);
      root.classList.remove("mobile-menu-open");
      body.classList.remove("mobile-menu-open");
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
        onClick={() => setIsOpen((current) => !current)}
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
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu(true);
        }}
      >
        <a
          className="mobile-menu-brand"
          href="#inicio"
          aria-label="Renata Dias — início"
          onClick={navigateToSection}
        >
          <img
            src="/images/renata-dias-logo-transparent-2026.png"
            alt=""
            width="718"
            height="497"
          />
        </a>

        <div className="mobile-menu-content">
          <p className="mobile-menu-kicker">Navegue pelo site</p>
          <div className="mobile-menu-links">
            <a href="#servicos" onClick={navigateToSection}>Serviços</a>
            <a href="#resultado" onClick={navigateToSection}>Resultados</a>
            <a href="#sobre" onClick={navigateToSection}>Sobre</a>
            <a href="#localizacao" onClick={navigateToSection}>Localização</a>
            <a href="#duvidas" onClick={navigateToSection}>Dúvidas</a>
          </div>
        </div>

        <a
          className="mobile-menu-cta"
          href={bookingUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => closeMenu()}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 2v4M16 2v4M3 10h18m-12 6 2 2 4-4" />
            <rect x="3" y="4" width="18" height="18" rx="2" />
          </svg>
          Agendar online
        </a>

        <p className="mobile-menu-note">Atendimento com hora marcada</p>
      </nav>
    </div>
  );
}
