import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';
import AnimatedDialog from './AnimatedDialog';
import { hasListingPhoto } from '../data/productMedia';
import { flyProductImage } from '../hooks/flyProductImage';

export default function ProductGrid({ products, onAdd, catalogueTargets, className = '' }) {
  const [selected, setSelected] = useState(null);
  const close = () => setSelected(null);
  const productLink = selected && '/products/' + encodeURIComponent(selected.id);
  const selectedHasPhoto = selected && hasListingPhoto(selected);

  return <>
    <div className={`product-grid ${className}`}>
      <AnimatePresence>{products.map(product => <ProductCard key={product.id} product={product} onAdd={onAdd} onQuickView={setSelected} catalogueTargets={catalogueTargets}/>)}</AnimatePresence>
    </div>
    <AnimatePresence>
      {selected && <AnimatedDialog key="quick-view" title={selected.name} onClose={close}>
        <div className={selectedHasPhoto ? 'quick-view' : 'quick-view quick-view-specs'}>
          {selectedHasPhoto && <img src={selected.image} alt={selected.name}/>}
          <div>
            <p className="eyebrow">{selected.category} · {selected.code}</p>
            <p>{selected.detail}</p>
            <div className="shop-actions">
              <Link className="button button-outline" to={productLink} onClick={close}>{selected.variations?.length ? 'Choose size' : 'View details'}</Link>
              {!selected.variations?.length && <button className="button button-dark" type="button" onClick={event => {
                const dialog = event.currentTarget.closest('dialog');
                if (catalogueTargets) flyProductImage(dialog.querySelector('img'), catalogueTargets.cart.current);
                dialog.close();
                close();
                onAdd(selected, { openDrawer: !catalogueTargets });
              }}>Add to cart</button>}
            </div>
          </div>
        </div>
      </AnimatedDialog>}
    </AnimatePresence>
  </>;
}
