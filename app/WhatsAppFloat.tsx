"use client";

import { useEffect, useState } from "react";

type WhatsAppFloatProps = {
  href: string;
  children: React.ReactNode;
};

export default function WhatsAppFloat({ href, children }: WhatsAppFloatProps) {
  const [isVisibleOnMobile, setIsVisibleOnMobile] = useState(false);
  const [overlapsQuestions, setOverlapsQuestions] = useState(false);

  useEffect(() => {
    const questions = document.querySelector(".faq-list");
    if (!questions || !("IntersectionObserver" in window)) return;
    // Watch only the area occupied by the floating button, including the
    // bottom safe area on phones. The FAQ can resize as answers open.
    const button = document.querySelector<HTMLElement>(".whatsapp-float");
    if (!button) return;
    let observer: IntersectionObserver;
    const watchCorner = () => {
      observer?.disconnect();
      const { top, left } = button.getBoundingClientRect();
      const y = Math.max(0, Math.floor(top) - 24);
      const x = Math.max(0, Math.floor(left) - 12);
      observer = new IntersectionObserver(([entry]) => {
        setOverlapsQuestions(entry.isIntersecting);
      }, { rootMargin: `-${y}px 0px 0px -${x}px` });
      observer.observe(questions);
    };
    watchCorner();
    window.addEventListener("resize", watchCorner);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", watchCorner);
    };
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 960px)");

    function updateVisibility() {
      if (desktop.matches) {
        setIsVisibleOnMobile(true);
        return;
      }

      const firstScreen = document.querySelector<HTMLElement>(".hero-stage");
      setIsVisibleOnMobile(
        !firstScreen || firstScreen.getBoundingClientRect().bottom <= 72,
      );
    }

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);

    if (typeof desktop.addEventListener === "function") {
      desktop.addEventListener("change", updateVisibility);
    } else {
      desktop.addListener(updateVisibility);
    }

    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);

      if (typeof desktop.removeEventListener === "function") {
        desktop.removeEventListener("change", updateVisibility);
      } else {
        desktop.removeListener(updateVisibility);
      }
    };
  }, []);

  return (
    <a
      className={`whatsapp-float${isVisibleOnMobile ? " is-visible" : ""}${overlapsQuestions ? " is-near-faq" : ""}`}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Falar com a Renata pelo WhatsApp"
    >
      {children}
    </a>
  );
}
