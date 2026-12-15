import { useState } from 'react';
import { AnimatePresence, m, useReducedMotion } from 'framer-motion';

const steps = [
  { label: 'Brief', title: 'Start with the procedure', detail: 'Tell JJ what the instrument needs to do, using a sketch, reference, or a description of the change.' },
  { label: 'Design', title: 'Work through the design', detail: 'Discuss the shape, dimensions, and handling with the team as they explore a new instrument or adaptation.' },
  { label: 'Manufacture', title: 'Made in Kerala', detail: 'JJ designs and manufactures surgical instruments in Kerala for a range of specialties.' },
];

const shape = 'M36 88H140L158 77H223L273 65V76L228 91H162L146 105H36Q27 105 27 97Q27 88 36 88Z';

function ProcessGraphic({ step }) {
  return <svg viewBox="0 0 300 170" aria-hidden="true">
    <g transform="translate(0 -14)">
      {step > 0 && <path className="process-guide" d="M17 98H283M28 65V43M273 65V43M28 48H273M28 45v6m245-6v6M146 105v23m82-37v37m-82-5h82"/>}
      {step === 2 && <path className="process-edge" d="M36 88H140L158 77H223L273 65V76L228 91H162L146 105H36Q27 105 27 97Q27 88 36 88Z" transform="translate(0 7)"/>}
      <path className={`process-outline step-${step}`} d={shape} pathLength="100"/>
      {step > 0 && <path className="process-detail" d="M44 91v11m8-11v11m8-11v11m8-11v11m8-11v11m8-11v11m8-11v11m81-20h37"/>}
      {step === 0 && <path className="process-guide" d="M29 125Q91 131 144 121M175 63Q231 62 258 43M251 43h7v7"/>}
    </g>
  </svg>;
}

export default function ManufacturingProcess() {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const step = steps[active];
  return <div className="manufacturing-process">
    <div className="manufacturing-steps" role="group" aria-label="Explore custom instrument design">
      {steps.map(({ label }, index) => <button type="button" key={label} aria-pressed={index === active}
        aria-controls="manufacturing-step" onClick={() => setActive(index)}>{label}</button>)}
    </div>
    <div className="manufacturing-process-graphic">
      <AnimatePresence initial={false}>
        <m.div key={active} initial={reduced ? false : { opacity: 0, x: 12, rotateY: -10 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }} exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : .32 }}>
          <ProcessGraphic step={active}/>
        </m.div>
      </AnimatePresence>
    </div>
    <div id="manufacturing-step" className="manufacturing-step-copy" aria-live="polite">
      <h3>{step.title}</h3><p>{step.detail}</p>
    </div>
  </div>;
}
