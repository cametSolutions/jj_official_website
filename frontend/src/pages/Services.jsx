import { Link } from 'react-router-dom';
import { ArrowUpRight, BadgeCheck, Focus, ScanLine, Wrench } from 'lucide-react';
import PageHero from '../components/PageHero';
import './companyPages.css';

const services = [
  { icon: Wrench, title: 'Repair & sharpening', text: 'We sharpen scissors, cutting forceps, bone and Kerrison rongeurs, osteotomes and gouges.' },
  { icon: Focus, title: 'Instrument alignment', text: 'We realign surgical instruments, including retractors and mosquito forceps.' },
  { icon: ScanLine, title: 'Shape restoration', text: 'We restore the original shape of damaged instruments. Share a photo or describe the damage to discuss your options.' },
  { icon: BadgeCheck, title: 'Workmanship guarantee', text: 'JJ guarantees the quality of its steel and workmanship. Contact the team with your instrument code for details.' },
];

function ServiceArt() {
  return <svg className="care-tools" viewBox="0 0 480 380">
    <defs>
      <linearGradient id="chrome" x2="1" y2=".35">
        <stop stopColor="#90849f"/><stop offset=".29" stopColor="#fff"/><stop offset=".5" stopColor="#e4e0f2"/>
        <stop offset=".78" stopColor="#a799bf"/><stop offset="1" stopColor="#fafaff"/>
      </linearGradient>
      <linearGradient id="gear-metal" x2=".65" y2="1"><stop stopColor="#ab84db"/><stop offset="1" stopColor="#513273"/></linearGradient>
      <g id="cog">
        {Array.from({length:12},(_,i) => <rect key={i} x="-13" y="-100" width="26" height="32" rx="5" transform={'rotate('+i*30+')'}/>)}
        <path fillRule="evenodd" d="M0 -84a84 84 0 1 1 0 168a84 84 0 1 1 0-168 M0 -39a39 39 0 1 0 0 78a39 39 0 1 0 0-78"/>
      </g>
      <path id="spanner" fillRule="evenodd" d="M-21 -39Q-69 -62 -52 -117L-21 -82 10 -91 20 -123 -10 -155Q49 -160 57 -103Q64 -58 21 -39L16 78A38 38 0 1 1 -16 78Z M0 92l17 10v20l-17 10 -17 -10v-20Z"/>
    </defs>
    <g transform="translate(316 222)"><g className="cog-spin">
      <use href="#cog" y="9" fill="#442460"/><use href="#cog" fill="#8656b6"/>
      <circle r="82" fill="none" stroke="url(#gear-metal)" strokeWidth="13"/>
      <circle r="44" fill="none" stroke="#c2a6e5" strokeWidth="5"/>
    </g></g>
    <g transform="translate(198 187)"><g className="spanner-turn">
      <use href="#spanner" x="6" y="7" fill="#574769" stroke="#574769" strokeWidth="4"/>
      <use href="#spanner" fill="url(#chrome)" stroke="#827395" strokeWidth="2"/>
      <rect x="-9" y="-32" width="18" height="105" rx="9" fill="#665375"/>
      <path d="M-4 -24V65" stroke="#c9bbe0" strokeWidth="3" strokeLinecap="round"/>
    </g></g>
  </svg>;
}

export default function Services() {
  return <main className="inner-page company-page">
    <PageHero variant="care" label="Instrument services" title="Repair" accent="&amp; care."
      description="From a dull cutting edge to a misaligned tip, tell us what’s changed and our team will help you find the right service."
      href="#service-options" action="See our services"><ServiceArt/></PageHero>
    <section className="wrap service-options" id="service-options">
      <div className="folio-label">What we offer</div>
      <h2>Instrument services</h2>
      <div className="repair-grid">
        {services.map(({ icon: Icon, title, text }, index) => <article key={title}>
          <header><Icon size={32} strokeWidth={1.6}/><span>0{index + 1}</span></header>
          <h3>{title}</h3><p>{text}</p>
          <Link to="/contact#enquiry" aria-label={'Enquire about ' + title}>Enquire <ArrowUpRight size={18}/></Link>
        </article>)}
      </div>
      <div className="show-invite">
        <div><h2>Request a service quote</h2><p><a href="tel:+914802735959">+91 480 273 5959</a> / <a href="tel:+914802735858">+91 480 273 5858</a></p></div>
        <Link className="folio-link" to="/contact#enquiry">Get a quote <ArrowUpRight size={17}/></Link>
      </div>
    </section>
  </main>;
}

