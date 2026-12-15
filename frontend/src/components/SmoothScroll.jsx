import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import 'lenis/dist/lenis.css';
import { loadScrollMotion } from '../hooks/loadScrollMotion';

export default function SmoothScroll({ locked }) {
  const instance = useRef(null);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let generation = 0;
    let ticker;
    function dispose() {
      generation += 1;
      instance.current?.destroy();
      instance.current = null;
      ticker?.remove(tick);
    }
    function tick(time) { instance.current?.raf(time * 1000); }
    async function setup() {
      dispose();
      if (!media.matches || locked) return;
      const request = generation;
      try {
        const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([import('lenis'), loadScrollMotion()]);
        if (request !== generation) return;
        const lenis = new Lenis({ lerp: .12, anchors: true, allowNestedScroll: true });
        lenis.on('scroll', ScrollTrigger.update);
        instance.current = lenis;
        ticker = gsap.ticker;
        ticker.add(tick);
      } catch { /* Native scrolling remains available. */ }
    }
    setup();
    media.addEventListener('change', setup);
    return () => { media.removeEventListener('change', setup); dispose(); };
  }, [locked]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = hash && document.getElementById(hash.slice(1));
      if (target) {
        if (instance.current) instance.current.scrollTo(target);
        else target.scrollIntoView();
      } else if (instance.current) instance.current.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
}
