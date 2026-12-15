import { useId, useLayoutEffect, useRef } from 'react';
import { m, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

export default function AnimatedDialog({ title, children, onClose, onKeyDown }) {
  const dialog = useRef(null);
  const titleId = useId();
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  const hidden = reduced ? { opacity: 1 } : { opacity: 0, y: 14, scale: .98 };
  return <m.dialog ref={dialog} className="animated-dialog" aria-labelledby={titleId} data-lenis-prevent onKeyDown={onKeyDown}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    initial={hidden} animate={{ opacity: 1, y: 0, scale: 1 }} exit={hidden} transition={{ duration: reduced ? 0 : .2 }}>
    <div className="animated-dialog-body">
      <header><h2 id={titleId}>{title}</h2><button className="icon-button" type="button" onClick={onClose} aria-label="Close preview"><X size={18}/></button></header>
      {children}
    </div>
  </m.dialog>;
}
