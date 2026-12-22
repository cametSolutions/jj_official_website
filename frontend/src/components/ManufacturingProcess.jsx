import InstrumentShowcase from './InstrumentShowcase';
import { useRef, useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';

const steps = [
  { label: 'Brief', title: 'Start with the procedure', detail: 'Tell JJ what the instrument needs to do, using a sketch, reference, or a description of the change.' },
  { label: 'Design', title: 'Work through the design', detail: 'Discuss the shape, dimensions, and handling with the team as they explore a new instrument or adaptation.' },
  { label: 'Manufacture', title: 'Made in Kerala', detail: 'JJ designs and manufactures surgical instruments in Kerala for a range of specialties.' },
];

function ScissorsSketch() {
  return <svg viewBox="-145 -80 290 160" fill="none" stroke="#dfd4ff" aria-hidden="true">
    <path d="M-135 0H135M0 -65V65" strokeDasharray="3 5" opacity=".55"/>
    {[1,-1].map(side => <g key={side} transform={'scale(1 ' + side + ')'}>
      <ellipse cx="-90" cy="30" rx="29" ry="21"/>
      <ellipse cx="-90" cy="30" rx="23" ry="15"/>
      <path d="M-68 17L-7 -7Q65 -25 118 -24Q110 -16 5 6L-62 31"/>
    </g>)}
    <circle r="6"/><path d="M-3 -3L3 3"/>
  </svg>;
}
export default function ManufacturingProcess() {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const step = steps[active];
  const assembly = useRef(.5);
  return <div className="manufacturing-process">
    <div className="manufacturing-steps" role="group" aria-label="Explore custom instrument design">
      {steps.map(({ label }, index) => <button type="button" key={label} aria-pressed={index === active}
        aria-controls="manufacturing-step" onClick={() => { assembly.current = index / 2; setActive(index); }}>{label}</button>)}
    </div>
    <div className="manufacturing-process-graphic">
      <AnimatePresence initial={false}>
        <m.div key={active > 0 ? "model" : "sketch"} data-cut-story="" initial={reduced ? false : { opacity: 0, x: 12, rotateY: -10 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }} exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : .32 }}>
          {active === 0 ? <ScissorsSketch/> : <>
            <img src="/images/hero-operating-scissors.png" alt="Operating scissors"/>
            <InstrumentShowcase model={0} reduced={reduced} forgeProgress={assembly}/>
          </>}
        </m.div>
      </AnimatePresence>
    </div>
    <div id="manufacturing-step" className="manufacturing-step-copy" aria-live="polite">
      <h3>{step.title}</h3><p>{step.detail}</p>
    </div>
  </div>;
}

