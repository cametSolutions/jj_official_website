import { Link } from 'react-router-dom';
import { PackageSearch, ArrowUpRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import InstrumentShowcase from './InstrumentShowcase';
import SurgicalPresenter from './SurgicalPresenter';
import './cinematic.css';

export default function AnimatedHero({ scope }) {
  const reduced = useReducedMotion();
  return <section className="medical-hero surgeon-story">
    <div className="wrap surgeon-intro">
      <div className="guide-caption">01 &nbsp; / &nbsp; The surgeon’s toolkit</div>
      <h1>Surgical <span className="guide-accent">precision.</span></h1>
      <p>Designed and manufactured in Kerala by JJ International Instruments.</p>
      <div className="instrument-stage surgeon-stage" data-kit="">
        <InstrumentShowcase reduced={reduced} kit/>
        <SurgicalPresenter scope={scope}/>
      </div>
      <div className="guide-actions">
        <Link to="/catalogue">Shop instruments <ArrowUpRight size={17}/></Link>
        <Link to="/tracking"><PackageSearch size={17}/> Track order</Link>
      </div>
    </div>
  </section>;
}
