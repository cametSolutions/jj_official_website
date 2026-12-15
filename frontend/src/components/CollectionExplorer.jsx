import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, FileDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import InstrumentShowcase from './InstrumentShowcase';

const groups = [
  { slug: 'orthopaedic-surgery', model: 3, image: '/images/instrument-detail.jpg', position: '50% 52%' },
  { slug: 'general-surgery', model: 2, image: '/images/surgical-setup.jpg', position: '50% 55%' },
  { slug: 'hand-surgery', model: 0, image: '/images/instrument-tray.jpg', position: '70% 56%' },
  { slug: 'spine-surgery', model: 4, image: '/images/surgical-setup.jpg', position: '73% 44%' },
  { slug: 'cardiac-surgery', model: 1, image: '/images/instrument-detail.jpg', position: '76% 32%' },
];

export default function CollectionExplorer({ categories, onSelect }) {
  const [selection, setSelection] = useState(groups[0].slug);
  const options = useRef(null);
  const reduced = useReducedMotion();
  const featured = groups.flatMap(group => {
    const category = categories.find(item => item.slug === group.slug);
    return category ? [{ ...category, model: group.model, photo: group.image, position: group.position }] : [];
  });
  const collections = [...featured, ...categories
    .filter(category => !groups.some(group => group.slug === category.slug))
    .map(category => ({ ...category, photo: '/images/instrument-detail.jpg', position: '55% 53%' }))];
  const active = collections.find(item => item.slug === selection) ?? collections[0];

  useEffect(() => {
    const rail = options.current;
    const button = rail?.querySelector('[aria-pressed="true"]');
    if (!button || rail.scrollWidth <= rail.clientWidth) return;
    const item = button.getBoundingClientRect();
    const track = rail.getBoundingClientRect();
    if (item.left < track.left || item.right > track.right) {
      rail.scrollBy({ left: item.left - track.left - (track.width - item.width) / 2, behavior: reduced ? 'instant' : 'smooth' });
    }
  }, [active?.slug, reduced]);

  if (!active) return null;

  return <section className="wrap medical-section collection-explorer" id="specialties" aria-labelledby="collection-heading">
    <div className="collection-heading">
      <h2 id="collection-heading">Explore by specialty</h2>
      <Link className="collection-all" to="/catalogue">All instruments <ArrowUpRight size={16}/></Link>
    </div>
    <div className="collection-layout">
      <div className="collection-index">
        <div className="surgical-presenter-dock" aria-hidden="true"/>
        <div className="collection-options" ref={options} role="group" aria-label="Select a surgical specialty">
          {collections.map((item, index) => <m.button key={item.slug} type="button" aria-pressed={item.slug === active.slug}
            initial={false} whileInView={reduced ? undefined : { opacity: [.65, 1], x: [-8, 0] }}
            viewport={{ once: true }} transition={{ duration: reduced ? 0 : .42, delay: reduced ? 0 : index * .026 }}
            whileHover={reduced ? undefined : { x: 3, rotateY: -3, transformPerspective: 500 }}
            aria-controls="collection-preview" onClick={() => { setSelection(item.slug); onSelect(); }}>
            {item.name}<ArrowRight size={17}/>
          </m.button>)}
        </div>
      </div>
      <div className="collection-visual" id="collection-preview">
        <AnimatePresence initial={false}>
          <m.img key={active.slug} src={active.photo} alt="" loading="lazy" style={{ objectPosition: active.position }}
            initial={reduced ? false : { opacity: 0, scale: 1.035 }} animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .38 }}/>
        </AnimatePresence>
        {active.model !== undefined && <InstrumentShowcase reduced={reduced} model={active.model}/>}
        <div className="collection-caption">
          <m.h3 key={active.slug} aria-live="polite" initial={reduced ? false : { opacity: .35, y: 7 }}
            animate={{ opacity: 1, y: 0 }} transition={{ duration: .24 }}>{active.name}</m.h3>
          <div>
            <Link to={`/catalogue?category=${encodeURIComponent(active.name)}`}>Browse range <ArrowUpRight size={16}/></Link>
            {active.catalog && <a href={active.catalog} target="_blank" rel="noreferrer" aria-label={`Open ${active.name} PDF catalogue`}><FileDown size={16}/> PDF</a>}
          </div>
        </div>
      </div>
    </div>
  </section>;
}
