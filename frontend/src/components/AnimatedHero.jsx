import { m, useReducedMotion } from 'framer-motion';
import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { usePointerMotion } from '../hooks/usePointerMotion';
import InstrumentShowcase from './InstrumentShowcase';

const easing = [.22, 1, .36, 1];
const words = ['Surgical', 'precision.'];
const reveal = { hidden: { y: '105%', opacity: 0 }, visible: { y: 0, opacity: 1, transition: { duration: .65, ease: easing } } };

function MagneticLink({ className, children, to }) {
  const { style, handlers } = usePointerMotion(7);
  return <m.span className="magnetic-link" style={style}>
    <Link className={className} to={to} {...handlers}>{children}</Link>
  </m.span>;
}

export default function AnimatedHero({ children }) {
  const reduced = useReducedMotion();
  const stage = useRef(null);
  useLayoutEffect(() => {
    stage.current.dataset.sequenceStart = String(performance.now());
  }, []);

  return <section className="medical-hero">
    <div className="hero-ambient" data-parallax-bg aria-hidden="true"><div/></div>
    <div className="wrap medical-hero-grid">
      <div className="medical-hero-copy">
        <m.h1 aria-label={words.join(' ')} initial={reduced ? false : 'hidden'} animate="visible" variants={{ visible: { transition: { staggerChildren: .11 } } }}>
          {words.map((word, index) => <span key={word} className={index === 1 ? 'hero-word hero-word-accent' : 'hero-word'} aria-hidden="true">
            <m.span variants={reveal}>{word}</m.span>
          </span>)}
        </m.h1>
        <p className="medical-lead">Surgical instruments designed and manufactured in Kerala.</p>
      </div>
      <div className="hero-stage-slot">
        <div className="instrument-stage hero-experience-stage tray-sequence" ref={stage}>
          <div className="journey-hero-scene">
            <InstrumentShowcase reduced={reduced} traySequence/>
            <div className="journey-hero-beam" aria-hidden="true"/>
            <div className="journey-dust" aria-hidden="true"/>
          </div>
          <div className="journey-opening" aria-hidden="true">
            <svg viewBox="0 0 100 100"><path pathLength="1" d="M39 68 62 13M57 68 38 13M50 43h.1M40 66a9 9 0 1 0 0 18 9 9 0 0 0 0-18m18 0a9 9 0 1 0 0 18 9 9 0 0 0 0-18"/></svg>
          </div>
          <div className="performer-workstand" aria-hidden="true"><span/><i/></div>
          {children}
        </div>
      </div>
      <m.div className="hero-actions" initial={reduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }} transition={{ duration: .52, delay: .26 }}>
        <MagneticLink className="button medical-primary" to="/catalogue">Shop instruments <ArrowRight size={18}/></MagneticLink>
        <MagneticLink className="button medical-secondary" to="/catalogue#catalogue-library">View catalogues <ArrowUpRight size={17}/></MagneticLink>
      </m.div>
    </div>
  </section>;
}
