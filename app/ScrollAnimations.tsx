"use client";

import { useEffect } from "react";

export default function ScrollAnimations() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !("IntersectionObserver" in window)) return;

    const selectionTimers = new Set<number>();
    const serviceCards = Array.from(
      document.querySelectorAll<HTMLElement>(".service-card"),
    );
    const isMobile = window.matchMedia("(max-width: 959px)").matches;

    const reveals = document.querySelectorAll<HTMLElement>('[data-aos="fade-up"]');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        observer.unobserve(element);
        if (element.matches(":focus-within")) continue;
        element.style.setProperty("--reveal-delay", (element.dataset.aosDelay ?? 0) + "ms");
        element.classList.add("reveal-once");
      }
    }, { rootMargin: "0px 0px 40px 0px" });
    // Do not hide content already in view, including a deep link or scroll restoration.
    for (const element of reveals) {
      if (element.getBoundingClientRect().top >= window.innerHeight) revealObserver.observe(element);
    }

    const serviceObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const card = entry.target as HTMLElement;
          const index = serviceCards.indexOf(card);
          const delay = isMobile ? 140 : Math.max(0, index % 3) * 140;
          const selectTimer = window.setTimeout(() => {
            card.classList.add("is-scroll-selected");

            const releaseTimer = window.setTimeout(() => {
              card.classList.remove("is-scroll-selected");
              selectionTimers.delete(releaseTimer);
            }, isMobile ? 850 : 1000);

            selectionTimers.add(releaseTimer);
            selectionTimers.delete(selectTimer);
          }, delay);

          selectionTimers.add(selectTimer);
          observer.unobserve(card);
        });
      },
      {
        rootMargin: isMobile ? "0px 0px -16% 0px" : "0px 0px -12% 0px",
        threshold: isMobile ? 0.6 : 0.42,
      },
    );

    serviceCards.forEach((card) => serviceObserver.observe(card));

    return () => {
      revealObserver.disconnect();
      serviceObserver.disconnect();
      selectionTimers.forEach((timer) => window.clearTimeout(timer));
      serviceCards.forEach((card) => card.classList.remove("is-scroll-selected"));
    };
  }, []);

  return null;
}
