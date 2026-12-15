import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { loadScrollMotion } from '../hooks/loadScrollMotion';
import InstrumentShowcase from './InstrumentShowcase';

export function ChapterMarker({ scope }) {
  const meter = useRef(null);
  const [chapter, setChapter] = useState('01 · Raw Steel');

  useEffect(() => {
    let cancelled = false;
    let context;
    loadScrollMotion().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const home = scope.current;
      const featured = home.querySelector('#home-featured');
      context = gsap.context(() => {
        ScrollTrigger.create({
          trigger: home, start: 'top top', end: 'bottom bottom',
          onRefresh: update, onUpdate: update,
        });
        function update(trigger) {
          const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
          if (!reduced) meter.current.style.transform = `scaleX(${trigger.progress})`;
          setChapter(featured && featured.getBoundingClientRect().top < innerHeight * .55 ? '02 · Featured Instruments' : '01 · Raw Steel');
        }
      }, home);
    }).catch(() => {});
    return () => { cancelled = true; context?.revert(); };
  }, [scope]);

  return <div className="journey-marker">
    <span>The Journey of an Instrument <b>{chapter}</b></span>
    <div className="journey-progress" aria-hidden="true"><i ref={meter}/></div>
  </div>;
}

export default function InstrumentJourney() {
  const section = useRef(null);
  const progress = useRef(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    let media;
    loadScrollMotion().then(({ gsap }) => {
      if (cancelled) return;
      const node = section.current;
      media = gsap.matchMedia();
      media.add({
        motion: '(prefers-reduced-motion: no-preference)',
        desktop: '(min-width: 800px)',
      }, ({ conditions }) => {
        if (!conditions.motion) return;
        const playhead = { value: 0 };
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: node, start: conditions.desktop ? 'top 84px' : 'top 83%',
            end: conditions.desktop ? '+=80%' : 'bottom 40%', pin: conditions.desktop, scrub: .55,
          },
          defaults: { ease: 'none' },
        });
        // The same playhead drives the steel model and the surrounding light.
        timeline.to(playhead, { value: 1, onUpdate: () => { progress.current = playhead.value; } }, 0)
          .to(node.querySelector('.journey-forge-glow'), { opacity: 0, scale: 1.14 }, 0)
          .fromTo(node.querySelector('.journey-forge-detail'), { y: 13, opacity: .65 }, { y: 0, opacity: 1 }, .24);
        return () => { progress.current = 0; };
      }, node);
    }).catch(() => {});
    return () => { cancelled = true; media?.revert(); };
  }, []);

  return <section id="forged" className="wrap medical-section journey-forge" ref={section} aria-labelledby="forge-heading">
    <div className="journey-forge-copy">
      <p className="eyebrow">The Journey of an Instrument · Chapter 02</p>
      <h2 id="forge-heading">Forged</h2>
      <p className="journey-forge-detail">Two shaped halves meet at a single pivot. That joint turns separate pieces of steel into one instrument.</p>
    </div>
    <div className="journey-forge-stage">
      <div className="journey-forge-glow" aria-hidden="true"/>
      <img src="/images/hero-operating-scissors.png" alt="Assembled surgical scissors" loading="lazy"/>
      <InstrumentShowcase reduced={reduced} model={0} forgeProgress={progress}/>
    </div>
  </section>;
}
