import PageHero from '../components/PageHero';
import InteractiveGallery from '../components/InteractiveGallery';

import { catalogueLinks } from '../data/catalogue';
import { useStore } from '../store';

const certificates = [
  { title: 'ISO 13485:2016 quality management', image: '/certificates/iso-13485.png' },
  { title: 'FDA establishment registration · 2025', image: '/certificates/fda-2025.png' },
  { title: 'European authorised representative · 2025–26', image: '/certificates/eu-representative.png' },
];

export default function Gallery() {
  const { categories, catalogues } = useStore();
  const catalogGroups = catalogues.map(item => ({ title: item.name, image: item.image, pdf: item.catalog, category: categories.find(c => c.catalog === item.catalog)?.name }));
  return <main className="inner-page">
    <PageHero variant="gallery" label="JJ Gallery" title="Certificates" accent="&amp; catalogues."
      description="Explore the instruments by specialty or view the quality documents published in our catalogues."
      href="#catalogues" action="Browse catalogues"/>
    <section className="wrap gallery-page certificate-archive" id="certificates" aria-labelledby="archive-title">
      <h2 id="archive-title">Certificates and registrations</h2>
      <p>Archived copies from <a href={catalogueLinks.special + '#page=2'} target="_blank" rel="noreferrer">JJ’s December 2025 catalogue, page 2</a>. Some dates have passed. Contact JJ for current documentation.</p>
      <InteractiveGallery items={certificates}/>
    </section>
    <section id="catalogues" className="wrap gallery-page" data-reveal>
      <h2 className="gallery-subtitle">Instrument catalogues</h2>
      <InteractiveGallery items={catalogGroups}/>
    </section>
  </main>;
}

