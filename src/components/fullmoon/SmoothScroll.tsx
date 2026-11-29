import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useScrollStore } from "./scroll-store";

/**
 * Smooth scrolling + the DOM half of the choreography.
 * Scroll progress is written straight into the Zustand store (no React state),
 * and every text animation is a GSAP tween so React never re-renders on scroll.
 */
export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const setProgress = useScrollStore.getState().set;

    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;
    let refreshFrame = 0;
    let disposed = false;

    const sync = (scroll: number, limit: number) => {
      setProgress(limit > 0 ? scroll / limit : 0);
    };

    // The store follows the document scroll position, whatever drives it:
    // Lenis, keyboard, scrollbar, anchor jumps or a restored position.
    const scrollLimit = () => {
      const limit =
        document.documentElement.scrollHeight - window.innerHeight;
      sync(window.scrollY, limit);
    };
    let limitFrame = 0;
    const onResize = () => {
      cancelAnimationFrame(limitFrame);
      limitFrame = requestAnimationFrame(scrollLimit);
    };
    window.addEventListener("scroll", scrollLimit, { passive: true });
    window.addEventListener("resize", onResize);
    scrollLimit();

    if (!reduceMotion) {
      lenis = new Lenis({
        duration: 1.15,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
      });

      lenis.on("scroll", (instance) => {
        sync(instance.scroll, instance.limit);
        ScrollTrigger.update();
      });

      tick = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      if (reduceMotion) return;

      // Elements already on screen at load must not wait for a scroll event.
      const revealElements = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      const viewportHeight = window.innerHeight;
      const visibleOnLoad = revealElements.filter(
        (element) => element.getBoundingClientRect().top < viewportHeight,
      );
      const revealOnScroll = revealElements.filter(
        (element) => !visibleOnLoad.includes(element),
      );

      gsap.set(revealElements, { y: 28, autoAlpha: 0 });
      gsap.to(visibleOnLoad, {
        y: 0,
        autoAlpha: 1,
        duration: 1,
        stagger: 0.1,
        ease: "power3.out",
        delay: 0.15,
      });

      ScrollTrigger.batch(revealOnScroll, {
        start: "top 94%",
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            autoAlpha: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: "power3.out",
            overwrite: true,
          }),
        onLeaveBack: (batch) =>
          gsap.to(batch, {
            y: 24,
            autoAlpha: 0,
            duration: 0.35,
            ease: "power2.in",
            overwrite: true,
          }),
      });

      gsap.fromTo(
        "[data-progress-fill]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { start: 0, end: "max", scrub: true },
        },
      );

      gsap.to("[data-hero-type]", {
        yPercent: -14,
        autoAlpha: 0.18,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    });

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;

      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;

      const element = document.querySelector<HTMLElement>(hash);
      if (!element) return;

      event.preventDefault();
      if (lenis) {
        lenis.scrollTo(element, { duration: 1.5 });
      } else {
        element.scrollIntoView({ block: "start" });
      }
    };
    document.addEventListener("click", onClick);

    refreshFrame = requestAnimationFrame(() => {
      if (!disposed) ScrollTrigger.refresh();
    });
    document.fonts?.ready
      .then(() => {
        if (!disposed) ScrollTrigger.refresh();
      })
      .catch(() => undefined);

    return () => {
      disposed = true;
      cancelAnimationFrame(refreshFrame);
      cancelAnimationFrame(limitFrame);
      document.removeEventListener("click", onClick);
      window.removeEventListener("scroll", scrollLimit);
      window.removeEventListener("resize", onResize);
      if (tick) {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
      }
      lenis?.destroy();
      ctx.revert();
    };
  }, []);

  return null;
}
