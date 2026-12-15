import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Focus, ScanLine, Scissors } from 'lucide-react';

const services = [
  { icon: Scissors, title: 'Repair Service', text: 'Sharpening for scissors, bone rongeurs, cutting forceps, Kerrison rongeurs, osteotomes and gouges.' },
  { icon: Focus, title: 'Alignment', text: 'Realignment of surgical instruments, including retractors and mosquito forceps.' },
  { icon: ScanLine, title: 'Shape', text: 'Restoration of the original shape of damaged instruments.' },
  { icon: BadgeCheck, title: 'Guarantee', text: 'JJ guarantees the quality of its steel and workmanship.' },
];

export default function Services() {
  return <main className="inner-page">
    <section className="catalogue-hero"><div className="wrap">
      <h1>Instrument <em>services.</em></h1>
      <p>Repair, sharpening, realignment and shape restoration from JJ International Instruments.</p>
      <div className="breadcrumbs">Home <span>/</span> Services</div>
    </div></section>
    <section className="wrap services-list" data-reveal aria-label="What we offer">
      {services.map(({ icon: Icon, title, text }, index) => <article className="service-row" data-reveal-item key={title}>
        <span className="service-number">{String(index + 1).padStart(2, '0')}</span>
        <div className="service-icon"><Icon size={24} aria-hidden="true"/></div>
        <div className="service-content"><h2>{title}</h2><p>{text}</p></div>
        <Link className="service-link" to="/contact" aria-label={`Enquire about ${title}`}><ArrowRight/></Link>
      </article>)}
    </section>
    <section className="about-cta"><div className="wrap">
      <div><h2>Request a service quote</h2><p><a href="tel:+914802735959">+91 480 273 5959</a> / <a href="tel:+914802735858">+91 480 273 5858</a></p></div>
      <Link className="button button-white" to="/contact">Get a quote <ArrowRight size={16}/></Link>
    </div></section>
  </main>;
}
