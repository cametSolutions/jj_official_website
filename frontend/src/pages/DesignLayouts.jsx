import { Link, useSearchParams } from 'react-router-dom';
import OrderTracker from '../components/OrderTracker';
import { categories, catalogueLinks, products } from '../data/catalogue';
import './design-layouts.css';

const layouts = [
  { id: 'clinical', name: 'Clinical Editorial', description: 'A light, spacious layout that leads with the company and its specialties.' },
  { id: 'industrial', name: 'Precision Industrial', description: 'A high-contrast layout that puts instrument photography and catalogue codes first.' },
  { id: 'catalogue', name: 'Catalogue First', description: 'A compact layout for buyers who want to find their specialty right away.' },
];

const specialtyUrl = name => `/catalogue?category=${encodeURIComponent(name)}`;

function Intro({ layout }) {
  return <div className="design-intro">
    <div className="design-container design-intro-grid">
      <div className="design-intro-copy">
        <p className="design-label">JJ International Instruments</p>
        <h1>Designers &amp; manufacturers of surgical instruments</h1>
        <p>Based in Kerala, India, JJ has designed and manufactured stainless steel surgical instruments since 1999.</p>
        <div className="design-actions">
          <Link className="design-button" to="/catalogue">Browse instruments</Link>
          <Link className="design-secondary" to="/about">About JJ</Link>
        </div>
      </div>
      {layout === 'industrial' && <figure className="design-photo">
        <img src={products[0].image} alt={products[0].name}/>
        <figcaption><span>{products[0].name}</span><b>{products[0].code}</b></figcaption>
      </figure>}
      {layout === 'clinical' && <div className="design-cover">
        <img src={categories[1].image} alt="JJ Orthopaedic Surgery catalogue cover"/>
        <a href={catalogueLinks.orthopaedic}>Open orthopaedic catalogue (PDF)</a>
      </div>}
    </div>
  </div>;
}

function Specialties() {
  return <div className="design-categories">
    <h2>Browse by specialty</h2>
    <ul>
      {categories.map(category => <li key={category.slug}>
        <Link to={specialtyUrl(category.name)}>{category.name}</Link>
      </li>)}
    </ul>
  </div>;
}

function Instruments() {
  return <div className="design-instruments">
    <div className="design-section-heading">
      <h2>Featured instruments</h2>
      <a href={catalogueLinks.special}>Open special catalogue (PDF)</a>
    </div>
    <div className="design-products">
      {products.map(product => <Link className="design-product" key={product.id} to={`/catalogue?category=${encodeURIComponent(product.category)}&q=${encodeURIComponent(product.code)}`}>
        <img src={product.image} alt="" loading="lazy"/>
        <div><span>{product.code}</span><h3>{product.name}</h3></div>
      </Link>)}
    </div>
  </div>;
}

function CompanyLinks() {
  return <div className="design-company">
    <div><h2>Services</h2><p>Custom instrument design, repair and refurbishment.</p><Link to="/services">Explore services</Link></div>
    <div><h2>Meet JJ</h2><p>Explore the gallery and find JJ at trade shows.</p><div className="design-actions"><Link to="/gallery">Gallery</Link><Link to="/tradeshows">Trade shows</Link></div></div>
    <div><h2>Contact JJ</h2><p>Get in touch for product enquiries and sales support.</p><Link to="/contact">Contact the team</Link></div>
  </div>;
}

export default function DesignLayouts() {
  const [params] = useSearchParams();
  const active = layouts.find(layout => layout.id === params.get('style')) ?? layouts[0];

  return <main className="design-preview">
    <div className="design-switch design-container">
      <div><strong>Compare website layouts</strong><p>{active.description}</p></div>
      <nav aria-label="Website layouts">
        {layouts.map(layout => <Link
          key={layout.id}
          to={`?style=${layout.id}`}
          aria-current={active.id === layout.id ? 'page' : undefined}
        >{layout.name}</Link>)}
      </nav>
    </div>
    <div className={`design-concept design-${active.id}`}>
      <Intro layout={active.id}/>
      <div className="design-container design-body">
        {active.id === 'industrial' ? <><Instruments/><Specialties/></> : <><Specialties/><Instruments/></>}
        <CompanyLinks/>
      </div>
    </div>
    <OrderTracker/>
  </main>;
}
