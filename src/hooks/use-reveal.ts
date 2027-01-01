import { useEffect } from "react";

const MOST_STEPS = 4;

/**
 * Brings each [data-reveal] element in, once, when the scroll reaches it.
 * Nothing is hidden before the observer answers, so without it the page is all there.
 */
export function useReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elements = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];
    const seen = new WeakSet<Element>();

    const done = (element: HTMLElement) => {
      observer.unobserve(element);
      delete element.dataset.state;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        // Those that arrive together come in one after the other.
        let step = 0;
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          const element = target as HTMLElement;
          if (!seen.has(element)) {
            seen.add(element);
            // Only what is still below the screen waits. The rest is already being looked at.
            if (boundingClientRect.top >= innerHeight) element.dataset.state = "waiting";
            else done(element);
          } else if (isIntersecting) {
            observer.unobserve(element);
            // Jumped over: there is no one to watch it come in.
            if (boundingClientRect.bottom <= 0) done(element);
            else {
              element.style.setProperty("--order", String(Math.min(step++, MOST_STEPS)));
              element.dataset.state = "in";
            }
          }
        }
      },
      // The huge top margin also catches what a jump or a fast scroll left behind.
      { rootMargin: "100000px 0px -40px 0px" },
    );

    // The keyboard never lands on something that cannot be seen.
    const show = (target: Element | null) => {
      const element = target?.closest<HTMLElement>("[data-reveal]");
      if (element) done(element);
    };
    const focus = ({ target }: FocusEvent) => show(target as Element);
    // Focus that goes into the panel is only heard as the window losing it.
    const leave = () => show(document.activeElement);
    const end = ({ target }: AnimationEvent) => {
      if ((target as HTMLElement).dataset.state === "in") done(target as HTMLElement);
    };

    elements.forEach((element) => observer.observe(element));
    document.addEventListener("focusin", focus);
    addEventListener("blur", leave);
    document.addEventListener("animationend", end);
    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", focus);
      removeEventListener("blur", leave);
      document.removeEventListener("animationend", end);
      elements.forEach((element) => delete element.dataset.state);
    };
  }, []);
}
