import InstrumentTurntable from './InstrumentTurntable';
import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion, useTransform } from 'framer-motion';
import { ArrowUpRight, Heart, MessageSquare, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { hasListingPhoto } from '../data/productMedia';
import { usePointerMotion } from '../hooks/usePointerMotion';
import { useStore } from '../store';

const spotlightCodes = ['OR5802-25', 'GN1276', 'OR1520', 'TS0239'];
const priceFormat = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

function InstrumentStage({ product }) {
  const reduced = useReducedMotion();
  const pointer = usePointerMotion(12);
  const rotateX = useTransform(pointer.y, current => -current * .6);
  const rotateY = useTransform(pointer.x, current => current * .85);

  return <div className="featured-studio-stage" {...pointer.handlers}>
    <m.div className="featured-studio-light" style={pointer.style} aria-hidden="true"/>
    <m.div className="featured-studio-tilt" style={reduced ? undefined : { rotateX, rotateY, transformPerspective: 680 }}>
      <AnimatePresence initial={false}>
        <m.img key={product.id} src={product.image} alt={product.name} loading="lazy"
          initial={reduced ? false : { opacity: 0, x: 38, z: -100, rotateY: -20, scale: .91 }}
          animate={{ opacity: 1, x: 0, z: 0, rotateY: 0, scale: 1 }}
          exit={{ opacity: 0, x: reduced ? 0 : -23 }}
          transition={{ duration: reduced ? 0 : .45, ease: [.22, 1, .36, 1] }}/>
      </AnimatePresence>
      <InstrumentTurntable product={product}/>
    </m.div>
  </div>;
}

export default function FeaturedInstrumentStudio({ products, onAdd }) {
  const [selected, setSelected] = useState(null);
  const { saved, toggleSaved } = useStore();
  const photos = products.filter(hasListingPhoto);
  const featured = [
    ...spotlightCodes.flatMap(code => photos.filter(product => product.code === code)),
    ...photos.filter(product => !spotlightCodes.includes(product.code)),
  ].slice(0, 4);
  const product = featured.find(item => item.id === selected) ?? featured[0];
  if (!product) return null;
  const url = '/products/' + encodeURIComponent(product.id);
  const isSaved = saved.includes(product.id);

  return <div className="featured-studio">
    <div className="featured-studio-display" id="featured-instrument-preview">
      <InstrumentStage product={product}/>
      <div className="featured-studio-copy">
        <p className="featured-studio-meta">{product.category} · {product.code}</p>
        <h3 aria-live="polite">{product.name}</h3>
        <p>{Number.isFinite(product.price) ? priceFormat.format(product.price) : 'Price on request'}</p>
        {product.detail && <p>{product.detail}</p>}
        {product.variations?.length > 0 && <p>Sizes: {product.variations.join(', ')}</p>}
        <div className="featured-studio-actions">
          <Link className="text-link" to={url}>View details <ArrowUpRight size={15}/></Link>
          {product.variations?.length ? <Link className="add-to-cart-button" to={url}>Choose size</Link>
            : <>
              <button className="add-to-cart-button" type="button" onClick={() => onAdd(product)}><ShoppingBag size={15}/> Add to cart</button>
              <button className="add-to-cart-button" type="button" onClick={() => onAdd(product, { type: 'quote' })}><MessageSquare size={15}/> Add to enquiry</button>
            </>}
          <button className="featured-studio-save" type="button" aria-label={'Wishlist ' + product.name}
            aria-pressed={isSaved} onClick={() => toggleSaved(product.id)}><Heart size={17} fill={isSaved ? 'currentColor' : 'none'}/></button>
        </div>
      </div>
    </div>
    <div className="featured-studio-selector" role="group" aria-label="Choose a featured instrument">
      {featured.map(item => <button type="button" key={item.id} onClick={() => setSelected(item.id)}
        aria-pressed={item.id === product.id} aria-controls="featured-instrument-preview">
        <img src={item.image} loading="lazy" alt=""/><span><strong>{item.name}</strong><small>{item.code}</small></span>
      </button>)}
    </div>
  </div>;
}

