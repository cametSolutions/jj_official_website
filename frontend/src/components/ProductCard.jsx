import InstrumentTurntable from './InstrumentTurntable';
import { ArrowUpRight, Eye, Heart, MessageSquare, ShoppingBag } from 'lucide-react';
import { m, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { hasListingPhoto } from '../data/productMedia';
import { flyProductImage } from '../hooks/flyProductImage';

export default function ProductCard({ product, onAdd, onQuickView, catalogueTargets, showCart = false }) {
  const reduced = useReducedMotion();
  const { saved, toggleSaved } = useStore();
  const target = '/products/' + encodeURIComponent(product.id);
  const active = saved.includes(product.id);
  const hasPhoto = hasListingPhoto(product);
  const price = Number.isFinite(product.price)
    ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(product.price)
    : 'Price on request';
  return <m.article className="product-card motion-product-card" layout={!reduced}
    initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
    exit={reduced ? undefined : { opacity: 0, scale: .98 }} whileHover={reduced ? undefined : { y: -4, scale: 1.014 }}
    transition={{ duration: reduced ? 0 : .23 }}>
    <div className={hasPhoto ? 'product-photo' : 'product-photo product-code-panel'}>
      <Link to={target} aria-label={`View ${product.name}`}>{hasPhoto
        ? <><img src={product.image} alt={product.name} loading="lazy"/><InstrumentTurntable product={product}/></>
        : <span aria-hidden="true">{product.code}<ArrowUpRight size={17}/></span>}</Link>
      <button className="wishlist-button" aria-label={'Wishlist ' + product.name} aria-pressed={active} onClick={event => {
        if (!active && catalogueTargets) flyProductImage(event.currentTarget.parentElement.querySelector('img'), catalogueTargets.wishlist.current);
        toggleSaved(product.id);
      }}><Heart size={18} fill={active ? 'currentColor' : 'none'}/></button>
      {onQuickView && <m.button className="product-quick-view" type="button" onClick={() => onQuickView(product)}
        whileTap={reduced ? undefined : { scale: .96 }} aria-label={`Quick view ${product.name}`}><Eye size={15}/> Quick view</m.button>}
    </div>
    <div className="product-meta"><span>{product.category}</span><small>{product.code}</small></div>
    <h3><Link to={target}>{product.name}</Link></h3><p>{product.detail}</p>
    {product.variations?.length > 0 && <p>Sizes: {product.variations.join(', ')}</p>}
    <div className="product-card-bottom"><strong className="price-pending">{price}</strong><Link className="text-link" to={target}>View details</Link></div>
    {product.variations?.length ? <Link className="add-to-cart-button" to={target}>Choose size</Link> : <>
      {(catalogueTargets || showCart) && <button type="button" className="add-to-cart-button" onClick={event => {
        if (catalogueTargets) flyProductImage(event.currentTarget.closest('article').querySelector('.product-photo img'), catalogueTargets.cart.current);
        onAdd(product, { openDrawer: !catalogueTargets });
      }}><ShoppingBag size={15}/> Add to cart</button>}
      <button type="button" className="add-to-cart-button" onClick={() => onAdd(product, { type: 'quote' })}><MessageSquare size={15}/> Add to enquiry</button>
    </>}
  </m.article>;
}


