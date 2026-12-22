import { useEffect, useRef, useState } from 'react';
import { showcase } from '../data/heroInstruments';

export default function InstrumentShowcase({ reduced, model, forgeProgress, traySequence = false, kit = false }) {
  const host = useRef(null);
  const [ready, setReady] = useState(false);
  const preview = model !== undefined;

  useEffect(() => {
    setReady(false);
    if (reduced) return;
    const controller = new AbortController();
    let destroy;
    const element = host.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      import('./instrumentScene').then(({ mountInstrumentScene }) =>
        controller.signal.aborted ? undefined : mountInstrumentScene(element, setReady, controller.signal, preview ? 'preview' : 'orbit', forgeProgress, traySequence)
      ).then(cleanup => {
        if (controller.signal.aborted) cleanup?.();
        else destroy = cleanup;
      }).catch(() => {});
    }, { rootMargin: '100px' });
    observer.observe(element);
    return () => {
      controller.abort();
      observer.disconnect();
      destroy?.();
    };
  }, [preview, reduced, forgeProgress, traySequence]);

  const showScene = ready && !reduced;
  if (preview) return <div className={showScene ? 'specialty-model is-ready' : 'specialty-model'} ref={host}
    data-model={model} role="img" aria-label="Representative 3D surgical instrument" aria-hidden={!showScene}/>;
  return <div className="instruments-view" role="img" aria-label={kit ? "Six surgical instruments" : "Five surgical instruments"}>
    <div className={showScene ? 'instrument-canvas is-ready' : 'instrument-canvas'} ref={host} aria-hidden="true"/>
    <div className={showScene ? 'instrument-fallback scene-active' : 'instrument-fallback'} aria-hidden="true">
      <div className="surgical-fallback">
        {kit && <svg className="fallback-retractor" viewBox="0 0 40 120"><path d="M12 114V10H32V27" fill="none" stroke="#389360" strokeWidth="9" strokeLinecap="round"/></svg>}
        {showcase.map(({ id, image }) => <img key={id} src={image} alt=""/>)}
      </div>
    </div>
  </div>;
}

