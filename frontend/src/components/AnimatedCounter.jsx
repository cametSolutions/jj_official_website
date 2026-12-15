import { useEffect, useRef } from 'react';
import { loadScrollMotion } from '../hooks/loadScrollMotion';

export default function AnimatedCounter({ value }) {
  const output = useRef(null);
  useEffect(() => {
    let active = true;
    let media;
    loadScrollMotion().then(({ gsap }) => {
      if (!active) return;
      media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const node = output.current;
        const state = { count: 0 };
        gsap.to(state, {
          count: value, duration: .85, ease: 'power2.out',
          scrollTrigger: { trigger: node, start: 'top 94%', once: true },
          onStart: () => { node.textContent = '0'; },
          onUpdate: () => { node.textContent = Math.round(state.count); },
        });
        return () => { node.textContent = value; };
      });
    }).catch(() => {});
    return () => { active = false; media?.revert(); };
  }, [value]);
  return <><span className="sr-only">{value}</span><span className="animated-counter" ref={output} aria-hidden="true">{value}</span></>;
}
