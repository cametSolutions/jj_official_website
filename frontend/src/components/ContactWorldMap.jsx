import { useEffect, useRef } from 'react';
import { loadScrollMotion } from '../hooks/loadScrollMotion';

const origin = { x: 528, y: 162 };
const offices = [
  { name: 'Muscat', x: 482, y: 134, arc: 'M528 162Q525 124 482 134' },
  { name: 'Dubai', x: 476, y: 131, arc: 'M528 162Q511 107 476 131' },
  { name: 'United States', x: 157, y: 106, arc: 'M528 162Q355 -24 157 106' },
];

// Simplified land outlines in the same equirectangular view as the office pins.
const land = 'M44 62 86 32 137 54 170 31 233 41 240 70 209 76 191 96 164 109 143 129 154 150 177 159 171 168 145 157 132 139 112 132 102 109 85 99 79 78 53 80Z M200 34 241 14 286 24 268 59 242 72 225 60Z M177 159 211 158 235 177 259 183 253 202 224 229 216 254 199 270 193 245 183 222 185 197 166 176Z M336 87 349 67 373 64 392 32 433 24 459 40 486 28 528 44 570 37 620 48 664 44 707 64 668 80 657 102 619 111 606 138 581 143 575 172 554 161 545 141 533 151 529 170 512 157 500 130 479 120 465 139 451 129 439 113 420 111 399 103 378 111 358 104 342 107Z M351 117 391 109 421 124 431 146 451 148 426 175 413 205 391 220 374 204 369 179 344 168 330 144Z M436 190 445 183 447 202 435 217Z M565 174 591 177 607 191 636 186 652 199 629 200 600 194 573 186Z M589 218 627 201 654 204 677 224 666 244 644 252 621 239 590 243Z M686 254 708 230 715 239 703 260 686 268Z';

export default function ContactWorldMap() {
  const section = useRef(null);

  useEffect(() => {
    let active = true;
    let media;
    loadScrollMotion().then(({ gsap }) => {
      if (!active) return;
      media = gsap.matchMedia();
      media.add('(min-width: 761px) and (prefers-reduced-motion: no-preference)', () => {
        const root = section.current;
        const groups = root.querySelectorAll('.jj-contact-route');
        const captions = root.querySelectorAll('.jj-contact-map-caption');
        const timeline = gsap.timeline({
          scrollTrigger: { trigger: root, start: 'top 85%', end: 'bottom 49%', scrub: .65 },
        });
        groups.forEach((group, index) => {
          const route = group.querySelector('.jj-contact-route-line');
          const traveller = group.querySelector('.jj-contact-traveller');
          const pulse = group.querySelector('.jj-contact-pin-pulse');
          const caption = captions[index + 1];
          const length = route.getTotalLength();
          const progress = { value: 0 };
          gsap.set(traveller, { x: origin.x, y: origin.y });
          const moveX = gsap.quickSetter(traveller, 'x', 'px');
          const moveY = gsap.quickSetter(traveller, 'y', 'px');
          gsap.set(route, { strokeDasharray: length, strokeDashoffset: length });
          gsap.set(caption, { opacity: .65, y: 4 });
          timeline.to(route, { strokeDashoffset: 0, duration: .9, ease: 'none' }, index)
            .to(traveller, { opacity: 1, duration: .12 }, index)
            .to(progress, { value: 1, duration: .9, ease: 'none', onUpdate: () => {
              const point = route.getPointAtLength(progress.value * length);
              moveX(point.x);
              moveY(point.y);
            } }, index)
            .to(traveller, { opacity: 0, duration: .12 }, index + .86)
            .fromTo(pulse, { scale: .55, opacity: .85 }, { scale: 2.3, opacity: 0, transformOrigin: 'center', svgOrigin: offices[index].x + ' ' + offices[index].y, duration: .35 }, index + .87)
            .to(caption, { opacity: 1, y: 0, duration: .3 }, index + .87);
        });
      });
    }).catch(() => {}); // The SVG and captions are already visible without motion.
    return () => { active = false; media?.revert(); };
  }, []);

  return <section className="wrap jj-contact-map" ref={section} aria-labelledby="jj-contact-map-heading">
    <header>
      <div className="section-kicker">Chapter 06 · The Journey of an Instrument</div>
      <h2 id="jj-contact-map-heading">Shipped worldwide</h2>
      <p>Made in Kerala. Ready for the theatre.</p>
    </header>
    <figure>
      <svg viewBox="0 0 720 280" role="img" aria-label="Routes from Kerala to Muscat, Dubai and the United States">
        <defs>
          <pattern id="jj-contact-world-dots" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.3" fill="var(--editorial-accent)" opacity=".42"/>
          </pattern>
        </defs>
        <path d={land} fill="url(#jj-contact-world-dots)"/>
        {offices.map(({ name, x, y, arc }) => <g className="jj-contact-route" key={name}>
          <path className="jj-contact-route-line" d={arc}/>
          <circle className="jj-contact-pin-pulse" cx={x} cy={y} r="7"/>
          <circle className="jj-contact-pin" cx={x} cy={y} r="4.5"/>
          <g className="jj-contact-traveller"><circle r="8"/><path d="M-4 3 3-4M-2-4 4 2M-4 3h.1M4 2h.1"/></g>
        </g>)}
        <circle className="jj-contact-pin" cx={origin.x} cy={origin.y} r="6"/>
      </svg>
      <figcaption>
        <span className="jj-contact-map-caption">Made in Kerala</span>
        {offices.map(({ name }) => <span className="jj-contact-map-caption" key={name}>{name}</span>)}
      </figcaption>
    </figure>
  </section>;
}
