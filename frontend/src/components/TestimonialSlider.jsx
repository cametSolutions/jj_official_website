import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function TestimonialSlider({ testimonials }) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const total = testimonials.length;
  if (!total) return null;

  const active = index % total;
  const item = testimonials[active];
  const move = direction => setIndex(value => (value % total + direction + total) % total);

  return <section className="wrap medical-section testimonial-section" aria-labelledby="testimonial-heading" data-reveal>
    <div className="testimonial-heading">
      <h2 id="testimonial-heading">Customer testimonials</h2>
      {total > 1 && <div className="testimonial-controls">
        <button className="icon-button" type="button" onClick={() => move(-1)} aria-label="Previous testimonial"><ChevronLeft/></button>
        <button className="icon-button" type="button" onClick={() => move(1)} aria-label="Next testimonial"><ChevronRight/></button>
      </div>}
    </div>
    <div aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <m.blockquote key={item.id} initial={reduced ? false : { opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}
          exit={reduced ? undefined : { opacity: 0, x: -12 }} transition={{ duration: reduced ? 0 : .22 }}>
          <p>{item.detail}</p><cite>{item.name}</cite>
        </m.blockquote>
      </AnimatePresence>
    </div>
  </section>;
}
