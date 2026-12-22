import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

export default function InstrumentTurntable({ product }) {
  const ref = useRef(null);
  const reduced = useReducedMotion() || product.image?.startsWith('https://res.cloudinary.com/');
  useEffect(() => {
    if (reduced) return;
    const canvas = ref.current;
    let dispose, generation = 0;
    const observer = new IntersectionObserver(([entry]) => {
      const ticket = ++generation;
      if (!entry.isIntersecting) {
        dispose?.();
        dispose = null;
        return;
      }
      import('./turntable').then(({attach}) => {
        if (ticket === generation && !dispose) dispose = attach(canvas, product.id);
      }).catch(() => { delete canvas.dataset.ready; });
    });
    observer.observe(canvas);
    return () => {
      generation++;
      observer.disconnect();
      dispose?.();
      delete canvas.dataset.ready;
    };
  }, [product.id, reduced]);
  if (reduced) return null;
  return <><canvas className="instrument-turntable" ref={ref} width="1" height="1" aria-hidden="true"/><span className="model-caption">3D illustration</span></>;
}

