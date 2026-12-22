import InstrumentTurntable from '../components/InstrumentTurntable';
import { useEffect, useState } from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../store';
import ProductCard from '../components/ProductCard';

const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

export default function Product({ onAdd }) {
  const { id } = useParams();
  const { products, saved, toggleSaved } = useStore();
  const product = products.find(item => item.id === id);
  useEffect(() => {
    if (!product) return;
    const title = document.title;
    document.title = product.name + ' | JJ International Instruments';
    return () => { document.title = title; };
  }, [product]);
  if (!product) return <main className="wrap shop-page"><h1>Instrument unavailable</h1><Link to="/catalogue">Browse instruments</Link></main>;
  return <ProductDetails key={product.id} {...{ product, products, saved, toggleSaved, onAdd }}/>;
}

function ProductDetails({ product, products, saved, toggleSaved, onAdd }) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [photo, setPhoto] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [variation, setVariation] = useState(product.variations?.[0] || '');
  const images = [...new Set([product.image, ...(product.images || [])])];
  const related = products.filter(item => item.id !== product.id && item.category === product.category).slice(0, 4);
  const add = type => onAdd(product, { quantity: Number(quantity), variation, type });
  return <main className="wrap shop-page">
    <Link className="text-link" to="/catalogue"><ArrowLeft size={16}/> Catalogue</Link>
    <div className="detail-layout" data-reveal>
      <div><div className="detail-image instrument-frame"><m.img key={images[active]} src={images[active] || images[0]} alt={product.name}
        initial={reduced ? false : { opacity: .35, scale: .99 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .25 }}/>
        {!photo && <InstrumentTurntable product={product}/>}
        {!reduced && <button type="button" className="turntable-toggle" onClick={() => setPhoto(!photo)}>
          {photo ? "Show 3D illustration" : "View product photo"}
        </button>}
        </div>
        {images.length > 1 && <div className="thumb-row">{images.map((image, index) => <button key={image} onClick={() => { setActive(index); setPhoto(true); }} aria-label={'View image ' + (index + 1)} aria-pressed={index === active}><img src={image} alt=""/></button>)}</div>}
      </div>
      <div><p className="eyebrow">{product.category} · {product.code}</p><h1>{product.name}</h1>
        <p><strong>{Number.isFinite(product.price) ? priceFormat.format(product.price) : 'Price on request'}</strong></p>
        {product.detail && <p>{product.detail}</p>}
        <dl className="specs">
          <div><dt>Item code</dt><dd>{product.code}</dd></div>
          {product.specifications?.length > 0 && <div><dt>Specifications</dt><dd><ul>{product.specifications.map((spec, index) => <li key={index}>{spec}</li>)}</ul></dd></div>}
          {product.variations?.length > 0 && <div><dt>Sizes</dt><dd>{product.variations.join(', ')}</dd></div>}
          {product.weight && product.weight !== 'N/A' && <div><dt>Listed weight</dt><dd>{product.weight}</dd></div>}
          {product.dimensions && product.dimensions !== 'N/A' && <div><dt>Listed dimensions</dt><dd>{product.dimensions}</dd></div>}
          {product.sourceCategories?.length > 0 && <div><dt>JJ shop categories</dt><dd>{product.sourceCategories.join(', ')}</dd></div>}
        </dl>
        {product.sourceUrl && <p><a className="text-link" href={product.sourceUrl}>View the official JJ listing</a></p>}
        <form className="commerce-form" onSubmit={event => { event.preventDefault(); add('order'); }}>
          {product.variations?.length > 0 && <label>Size<select value={variation} onChange={event => setVariation(event.target.value)}>{product.variations.map(size => <option key={size}>{size}</option>)}</select></label>}
          <label>Quantity<input type="number" min="1" max="999" required value={quantity} onChange={event => setQuantity(event.target.value)}/></label>
          <div className="shop-actions"><button className="button button-dark"><ShoppingBag size={17}/> Add to cart</button><button type="button" className="button button-outline" disabled={!(Number.isInteger(Number(quantity)) && quantity >= 1 && quantity <= 999)} onClick={() => add('quote')}>Request a quote</button><button type="button" className="icon-button" aria-label="Wishlist" aria-pressed={saved.includes(product.id)} onClick={() => toggleSaved(product.id)}><Heart fill={saved.includes(product.id) ? 'currentColor' : 'none'}/></button></div>
        </form>
      </div>
    </div>
    {related.length > 0 && <section><h2>Related instruments</h2><div className="product-grid">{related.map(item => <ProductCard key={item.id} product={item} onAdd={onAdd}/>)}</div></section>}
  </main>;
}



