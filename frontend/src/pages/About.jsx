import Workshop from '../components/Workshop';
import { Link } from 'react-router-dom';
import { ArrowUpRight, HeartHandshake, Lightbulb, ShieldCheck } from 'lucide-react';
import CompanyConnections from '../components/CompanyConnections';
import PageHero from '../components/PageHero';
import './companyPages.css';

export default function About() {
  return <main className="inner-page company-page">
    <PageHero variant="origin" label="About JJ · Established 1999" title="Made in" accent="Kerala."
      description="Since 1999, JJ International Instruments has worked with surgeons to design and manufacture stainless steel surgical instruments."
      href="#our-story" action="Our story"><Workshop/></PageHero>
    <section className="wrap origin-story" id="our-story" data-reveal>
      <div className="origin-split">
        <div>
          <div className="folio-label">Our story</div>
          <h2>From Kerala to <em>operating theatres.</em></h2>
          <p>Our manufacturing base is in Koratty, Kerala. From here, we supply surgical instruments across India and the Middle East.</p>
          <p>When a surgeon needs a different grip, reach or tip, our research and development team works with them to adapt an existing instrument or design a new one.</p>
        </div>
        <CompanyConnections/>
      </div>
      <div className="origin-principles">
        <article><HeartHandshake/><h3>Surgeon collaboration</h3><p>We start with the procedure and how the instrument needs to feel in the hand.</p></article>
        <article><Lightbulb/><h3>Custom design</h3><p>Bring us a sketch, a reference instrument or a change you’d like to make.</p></article>
        <article><ShieldCheck/><h3>Quality documentation</h3><p>Explore our published certificates and registrations.</p><Link to="/gallery#certificates">View documents <ArrowUpRight size={17}/></Link></article>
      </div>
      <div className="show-invite"><div><h2>Care for your instruments</h2><p>Explore sharpening, alignment and repair services.</p></div>
        <Link className="folio-link" to="/services">Explore services <ArrowUpRight size={17}/></Link>
      </div>
    </section>
  </main>;
}


