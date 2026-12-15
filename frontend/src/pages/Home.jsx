import { useRef, useState } from 'react';
import FeaturedInstrumentStudio from '../components/FeaturedInstrumentStudio';
import AnimatedHero from '../components/AnimatedHero';
import SurgicalPresenter from '../components/SurgicalPresenter';
import { catalogueLinks } from '../data/catalogue';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BadgeCheck, Globe2, Microscope, PackageSearch, Wrench } from 'lucide-react';
import CollectionExplorer from '../components/CollectionExplorer';
import AnimatedCounter from '../components/AnimatedCounter';
import TestimonialSlider from '../components/TestimonialSlider';
import InfiniteLogoSlider from '../components/InfiniteLogoSlider';
import ManufacturingProcess from '../components/ManufacturingProcess';
import { ChapterMarker } from '../components/InstrumentJourney';
import HomeProductSelection from '../components/HomeProductSelection';
import { useStore } from '../store';

const company = 'https://jjinternationalinstruments.com';
const capabilities = [
  { Icon: Wrench, title: 'Custom instrument design', text: 'Work with the JJ team to develop or adapt an instrument for your requirements.', link: '/contact', label: 'Discuss a custom instrument' },
  { Icon: BadgeCheck, title: 'Quality documentation', text: 'View certificates published by JJ International Instruments.', href: company + '/certificates/', label: 'View certificates' },
  { Icon: Globe2, title: 'International offices', text: 'Contact JJ teams in India, Oman, the United Arab Emirates and the United States.', href: company + '/overseas-office/', label: 'Find an office' },
];

export default function Home({ onAdd }) {
  const scope = useRef(null);
  const [cue, setCue] = useState(0);
  const { products, categories, logos, banners, testimonials } = useStore();
  const banner = banners[0];
  return <main className="medical-home journey-home" ref={scope}>
    <ChapterMarker scope={scope}/>
    
    <AnimatedHero><SurgicalPresenter scope={scope} cue={cue}/></AnimatedHero>
    <nav className="medical-quick" aria-label="Popular actions"><div className="wrap">
      <a href="#specialties"><Microscope className="quick-icon" size={19}/><span><strong><AnimatedCounter value={categories.length}/> surgical specialties</strong><small>Explore the instrument range</small></span><ArrowUpRight size={16}/></a>
      <Link to="/contact"><Wrench className="quick-icon" size={19}/><span><strong>Custom manufacturing</strong><small>Develop an instrument with JJ</small></span><ArrowUpRight size={16}/></Link>
      <Link to="/tracking"><PackageSearch className="quick-icon" size={19}/><span><strong>Track an order</strong><small>Use your JJ order reference</small></span><ArrowUpRight size={16}/></Link>
    </div></nav>
    <CollectionExplorer categories={categories} onSelect={() => setCue(value => value + 1)}/>
    {banner && <section className="wrap" data-reveal>
      <div className="medical-campaign">
        {banner.image && <img src={banner.image} alt="" loading="lazy"/>}
        <div><h2>{banner.name}</h2>{banner.detail && <p>{banner.detail}</p>}</div>
      </div>
    </section>}
    <section className="medical-featured" id="home-featured" data-reveal><div className="wrap medical-section">
      <div className="section-heading"><div><p className="eyebrow">From the JJ collection</p><h2>Featured instruments</h2></div><Link className="button button-outline" to="/catalogue">View all products <ArrowUpRight size={17}/></Link></div>
      <FeaturedInstrumentStudio products={products} onAdd={onAdd}/>
      <HomeProductSelection products={products} onAdd={onAdd}/>
      <p><a className="text-link" href={catalogueLinks.special}>Open the JJ special instruments catalogue <ArrowUpRight size={16}/></a></p>
    </div></section>
    <section className="wrap medical-section" data-reveal>
      <div className="medical-company"><div><p className="eyebrow">About JJ International</p><h2>Instrument manufacturing in Kerala</h2></div><div><p>JJ International Instruments works with surgeons to design and manufacture instruments for established procedures and custom requirements.</p><Link className="text-link" to="/about">About the company <ArrowUpRight size={17}/></Link></div></div>
      <div className="manufacturing-story" data-reveal-item>
        <div className="journey-manufacturing"><ManufacturingProcess/><i data-journey-scan aria-hidden="true"/></div>
        <div className="manufacturing-story-copy">
          <h3>Designed around the procedure</h3>
          <p>Share your requirements with JJ’s research and development team to discuss a new instrument or an adaptation.</p>
          <ul><li><strong><AnimatedCounter value={categories.length}/></strong> specialties</li><li><strong><AnimatedCounter value={products.length}/></strong> online listings</li></ul>
          <Link className="text-link" to="/about">About JJ manufacturing <ArrowUpRight size={16}/></Link>
        </div>
      </div>
      <div className="medical-capabilities">{capabilities.map(({ Icon, title, text, link, href, label }) => <article key={title} data-reveal-item><Icon size={27}/><h3>{title}</h3><p>{text}</p>{link ? <Link className="text-link" to={link}>{label} <ArrowUpRight size={15}/></Link> : <a className="text-link" href={href}>{label} <ArrowUpRight size={15}/></a>}</article>)}</div>
    </section>
    <InfiniteLogoSlider logos={logos}/>
    <TestimonialSlider testimonials={testimonials}/>
    <section className="medical-contact" data-reveal><div className="wrap medical-contact-inner"><div><h2>Talk to JJ International</h2><p>Send a product enquiry or discuss a bulk order or custom instrument.</p></div><Link className="button medical-primary" to="/contact">Contact our team <ArrowRight size={17}/></Link></div></section>
  </main>;
}
