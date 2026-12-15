import { useMemo, useState } from 'react';
import ProductCard from './ProductCard';
import { hasListingPhoto } from '../data/productMedia';
import './home-product-selection.css';

const productLimit = 6;

export default function HomeProductSelection({ products, onAdd }) {
  const [filter, setFilter] = useState('all');
  const photos = useMemo(() => products.filter(hasListingPhoto), [products]);
  const newProducts = useMemo(() => photos.filter(product => product.tag === 'New'), [photos]);
  const showNew = filter === 'new' && newProducts.length > 0;
  const shown = (showNew ? newProducts : photos).slice(0, productLimit);
  if (!shown.length) return null;

  return <section className="home-product-selection" aria-labelledby="home-product-heading">
    <div className="home-product-selection-heading">
      <h3 id="home-product-heading">More instruments</h3>
      {newProducts.length > 0 && <div role="group" aria-label="Filter instruments">
        <button type="button" aria-pressed={!showNew} onClick={() => setFilter('all')}>Selected</button>
        <button type="button" aria-pressed={showNew} onClick={() => setFilter('new')}>New</button>
      </div>}
    </div>
    <div className="product-grid">
      {shown.map(product => <ProductCard key={product.id} product={product} onAdd={onAdd} showCart/>)}
    </div>
  </section>;
}
