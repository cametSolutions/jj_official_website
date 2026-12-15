import InteractiveGallery from '../components/InteractiveGallery';

import { categories, catalogueLinks } from '../data/catalogue';

const catalogGroups = [
  { title: 'JJ Special Orthopaedic Instruments', category: 'Special Instruments', image: '/images/special-catalogue-page-25.jpg', pdf: catalogueLinks.special },
  ...categories.filter(item => !['Special Instruments', 'Micro Surgery', 'Endoscopic Surgery', 'Maxillofacial Surgery', 'Rhinoplasty Surgery'].includes(item.name)).map(item => ({ title: item.name, category: item.name, image: item.image, pdf: item.catalog })),
  { title: 'Catalogue Product Page', category: 'Orthopaedic Surgery', image: '/images/special-catalogue-page-20.jpg', pdf: catalogueLinks.special },
];

export default function Gallery() {
  return <main className="inner-page"><section className="catalogue-hero"><div className="wrap"><div className="eyebrow"><span className="eyebrow-line"/> JJ INTERNATIONAL · CATALOGUE GALLERY</div><h1>Instruments,<br/><em>in detail.</em></h1><p>Browse catalogue artwork and product pages copied into this website.</p><div className="breadcrumbs">Home <span>/</span> Gallery</div></div></section><section className="wrap gallery-page" data-reveal><InteractiveGallery items={catalogGroups}/></section></main>;
}
