import { useEffect, useRef } from 'react';
import { loadScrollMotion } from '../hooks/loadScrollMotion';

export default function ScrollReveal({ children, route }) {
  const root = useRef(null);

  useEffect(() => {
    let active = true;
    let media;
    loadScrollMotion().then(({ gsap }) => {
      if (!active) return;
      media = gsap.matchMedia();
      media.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 760px)' }, context => {
        if (!context.conditions.motion) return;
        for (const section of root.current.querySelectorAll('[data-reveal]')) {
          const headline = section.querySelector('h2');
          const items = [...section.querySelectorAll('[data-reveal-item]')];
          const images = [...section.querySelectorAll('[data-reveal-image]')];
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: section, start: 'top 89%', once: true },
            defaults: { ease: 'power2.out', clearProps: 'opacity,transform,clipPath' },
          });
          timeline.from(section, { y: 18, opacity: .78, duration: .55 });
          if (headline) timeline.from(headline, { y: 12, opacity: .6, duration: .45 }, .04);
          if (items.length) timeline.from(items, { y: 14, opacity: .65, stagger: .07, duration: .42 }, .12);
          if (images.length) timeline.from(images, { clipPath: 'inset(0 35% 0 0)', x: -12, duration: .6, stagger: .05 }, .1);
        }
        if (context.conditions.desktop) {
          for (const scan of root.current.querySelectorAll('[data-journey-scan]')) {
            gsap.fromTo(scan, { xPercent: -100, opacity: 0 }, {
              xPercent: 650, opacity: .65, ease: 'none',
              scrollTrigger: { trigger: scan.parentElement, start: 'top 85%', end: 'bottom 35%', scrub: .4 },
            });
          }
          for (const background of root.current.querySelectorAll('[data-parallax-bg]')) {
            gsap.to(background, { yPercent: 18, ease: 'none', scrollTrigger: { trigger: background.parentElement, start: 'top top', end: 'bottom top', scrub: .35 } });
          }
        }
      }, root);
    }).catch(() => {});
    return () => { active = false; media?.revert(); };
  }, [route]);

  return <div ref={root}>{children}</div>;
}
