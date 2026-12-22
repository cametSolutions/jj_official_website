import PageHero from '../components/PageHero';
import InstrumentTurntable from '../components/InstrumentTurntable';
import './catalogue.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, FileText, Heart, Search, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { catalogueLinks } from '../data/catalogue';
import { useStore } from '../store';
import ProductGrid from '../components/ProductGrid';

const catalogueLibrary = [
  { title: 'JJ Special Orthopaedic Instruments', pdf: catalogueLinks.special, image: '/images/special-catalogue-cover.jpg' },
  { title: 'Orthopaedic Surgery', pdf: catalogueLinks.orthopaedic, image: '/images/orthopaedic-catalogue-cover.jpg' },
  { title: 'Hand & Foot Surgery', pdf: catalogueLinks.hand, image: '/images/hand-surgery-catalogue-cover.jpg' },
  { title: 'Spine Surgery', pdf: catalogueLinks.spine, image: '/images/spinal-catalogue-cover.jpg' },
  { title: 'Plastic Surgery', pdf: catalogueLinks.plastic, image: '/images/plastic-surgery-catalogue-cover.jpg' },
  { title: 'General Surgery', pdf: catalogueLinks.general, image: '/images/general-surgery-catalogue-cover.jpg' },
  { title: 'Cardiac & Vascular', pdf: catalogueLinks.cardiac, image: '/images/cardiac-vascular-catalogue-cover.jpg' },
  { title: 'Laparoscopy', pdf: catalogueLinks.laparoscopy, image: '/images/laparoscopy-catalogue-cover.jpg' },
];

export default function Catalogue({ onAdd, cartCount, onCart }) {
  const { categories, products, saved } = useStore();
  const cart = useRef(null);
  const wishlist = useRef(null);
  const [params, setParams] = useSearchParams();
  const searchField = useRef(null);
  const focusSearch = params.get('focus') === 'search';
  useEffect(() => {
    if (focusSearch) searchField.current?.focus();
  }, [focusSearch]);
  const searchQuery = params.get('q') || '';
  const [search, setSearch] = useState(searchQuery);
  useEffect(() => setSearch(searchQuery), [searchQuery]);
  const active = params.get('category') || 'All instruments';
  const isAll = active === 'All instruments';
  const shown = useMemo(() => products.filter(product =>
    (isAll || product.category === active || (active === 'Special Instruments' && ['New', 'Catalogue'].includes(product.tag))) &&
    `${product.name} ${product.category} ${product.code}`.toLowerCase().includes(search.toLowerCase())
  ), [active, isAll, search, products]);
  const catalogUrl = categories.find(category => category.name === active)?.catalog;

  return <main className="inner-page catalogue-page">
    <PageHero variant="range" label="The JJ collection" title="Instrument" accent="catalogue."
      description="Explore the collection by specialty, instrument name or product code."
      href="#instrument-list" action="Browse instruments">
      <div className="range-display">
        {['19726','19735','1330'].map(code => <div className="range-piece" key={code}>
          <img src={'/images/jj-shop/' + code + '.jpg'} alt=""/>
          <InstrumentTurntable product={{id: 'jj-shop-' + code}}/>
        </div>)}
      </div>
    </PageHero>
    <div className="catalogue-toolbar"><div className="wrap">
      <Link className="button" ref={wishlist} to="/wishlist"><Heart size={17}/> Wishlist <span>{saved.length}</span></Link>
      <button className="button" ref={cart} type="button" onClick={onCart}><ShoppingBag size={17}/> Cart <span>{cartCount}</span></button>
    </div></div>
    <section id="instrument-list" className="wrap catalogue-layout">
      <aside className="filter-panel">
        <div className="filter-title"><SlidersHorizontal size={16}/> Browse by specialty</div>
        <button className={isAll ? 'filter-option selected' : 'filter-option'} aria-pressed={isAll} onClick={() => setParams({})}>All instruments <span>{products.length}</span></button>
        {categories.map(category => <button key={category.slug} className={active === category.name ? 'filter-option selected' : 'filter-option'} aria-pressed={active === category.name} onClick={() => setParams({ category: category.name })}>{category.name}<span>›</span></button>)}
        <div className="catalogue-help"><b>Need the complete range?</b><p>Find product photos, item codes and specifications in our PDF catalogues.</p><a href={catalogUrl || "/catalogue#catalogue-library"} target={catalogUrl ? "_blank" : undefined} rel="noreferrer">{catalogUrl ? "View catalogue" : "View catalogue library"} <ArrowUpRight size={14}/></a></div>
      </aside>
      <div className="catalogue-results">
        <div className="results-head"><div><h2>{active}</h2><p>{shown.length} {shown.length === 1 ? 'instrument' : 'instruments'}</p></div><label className="search-box"><Search size={17}/><input ref={searchField} aria-label="Search instruments" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search instruments…"/></label></div>
        <ProductGrid products={shown} onAdd={onAdd} catalogueTargets={{ cart, wishlist }}/>
        {!shown.length && <div className="no-results"><h3>{search ? "No instruments match your search" : "Browse the catalogue by specialty"}</h3><p>Use the catalogue link where available, or contact JJ for product codes and options.</p></div>}
        {isAll ? <section className="catalog-library" data-reveal id="catalogue-library"><div className="viewer-heading"><h3>PDF catalogues</h3></div><div className="catalog-library-grid">{catalogueLibrary.map(item => <a className="catalog-library-card" data-reveal-item href={item.pdf} target="_blank" rel="noreferrer" key={item.title}><FileText size={21}/><span>{item.title}</span><ArrowUpRight size={16}/></a>)}</div></section> : catalogUrl && <section className="local-catalogue-viewer"><div className="viewer-heading"><h3>{active}</h3><a className="text-link" href={catalogUrl} download>Download PDF <ArrowUpRight size={15}/></a></div><iframe src={`${catalogUrl}#view=FitH`} title={`${active} product catalogue`} loading="lazy"/></section>}
      </div>
    </section>
  </main>;
}


