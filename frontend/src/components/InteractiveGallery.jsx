import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import AnimatedDialog from './AnimatedDialog';

export default function InteractiveGallery({ items }) {
  const [index, setIndex] = useState(null);
  const reduced = useReducedMotion();
  const current = index === null ? null : items[index];
  const close = () => setIndex(null);
  const step = direction => setIndex(value => (value + direction + items.length) % items.length);
  const categoryLink = item => `/catalogue?category=${encodeURIComponent(item.category)}`;

  return <>
    <div className="gallery-grid">{items.map((item, position) => <article className="gallery-card" key={item.image} data-reveal-item>
      <button className="gallery-image gallery-preview" type="button" onClick={() => setIndex(position)} aria-label={`Preview ${item.title}`}>
        <img src={item.image} alt="" loading="lazy" data-reveal-image/><span><Maximize2 size={15}/></span>
      </button>
      <div className="gallery-card-copy">
        <div><h2>{item.category ? <Link to={categoryLink(item)}>{item.title}</Link> : <a href={item.pdf || item.image} target="_blank" rel="noreferrer">{item.title}</a>}</h2></div>
        <a href={item.pdf || item.image} target="_blank" rel="noreferrer" aria-label={`Open ${item.title}`}><ArrowUpRight size={17}/></a>
      </div>
    </article>)}</div>
    <AnimatePresence>
      {current && <AnimatedDialog key="gallery" title={current.title} onClose={close} onKeyDown={event => {
          if (event.key === 'ArrowLeft') step(-1);
          if (event.key === 'ArrowRight') step(1);
        }}>
        <div className="gallery-lightbox">
          {items.length > 1 && <button className="icon-button" type="button" aria-label="Previous gallery image" onClick={() => step(-1)}><ChevronLeft/></button>}
          <AnimatePresence initial={false} mode="wait">
            <m.img key={current.image} src={current.image} alt={current.title} initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }} exit={reduced ? undefined : { opacity: 0 }} transition={{ duration: reduced ? 0 : .16 }}/>
          </AnimatePresence>
          {items.length > 1 && <button className="icon-button" type="button" aria-label="Next gallery image" onClick={() => step(1)}><ChevronRight/></button>}
        </div>
        <div className="shop-actions">{current.category ? <Link className="text-link" to={categoryLink(current)} onClick={close}>Browse instruments <ArrowUpRight size={15}/></Link> : <a className="text-link" href={current.pdf || current.image} target="_blank" rel="noreferrer">{current.pdf ? 'Open PDF' : 'Open full size'} <ArrowUpRight size={15}/></a>}</div>
      </AnimatedDialog>}
    </AnimatePresence>
  </>;
}

