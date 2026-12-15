import { useState } from 'react';
import { ArrowRight, CheckCircle2, PackageSearch, Truck } from 'lucide-react';

import { useSearchParams } from 'react-router-dom';
import { api } from '../store';

export default function OrderTracker() {
  const [params] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get('order') || '');
  const [tracking, setTracking] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    setBusy(true); setError(''); setTracking(null);
    try {
      const data = await api('/orders/' + encodeURIComponent(orderNumber.trim()) + '/tracking');
      setTracking(data);
    } catch (err) {
      setError(err.message || 'Tracking is temporarily unavailable. Please try again.');
    } finally { setBusy(false); }
  };

  return <section className="tracking-section" id="track-order"><div className="wrap tracking-grid">
    <div className="tracking-copy"><div className="section-kicker">ORDER TRACKING</div><h2>Where is your<br/><em>order?</em></h2><p>Enter the order number from your JJ order confirmation to see its latest status.</p><form className="tracking-form" onSubmit={submit}><label className="sr-only" htmlFor="order-number">Order number</label><input id="order-number" required value={orderNumber} onChange={event => setOrderNumber(event.target.value)} placeholder="e.g. JJ-20261209-AB12CD34"/><button className="button button-dark" disabled={busy}>{busy ? 'Looking up…' : <>Track order <ArrowRight size={16}/></>}</button></form><p><a className="text-link" href="https://jjinternationalinstruments.com/tracking/">Track an order from the original website</a></p>{error && <p className="tracking-error" role="alert">{error}</p>}
      {tracking && <div className="tracking-result" aria-live="polite"><div className="tracking-result-head"><span className="tracking-status-icon"><CheckCircle2 size={19}/></span><div><small>ORDER {tracking.orderNumber}</small><b>{tracking.statusLabel}</b></div></div><div className="tracking-timeline">{tracking.updates.map((update, index) => <div className="tracking-update" key={`${update.at}-${index}`}><span className="tracking-update-dot"/><div><b>{update.label}</b><p>{update.message}</p><small>{new Date(update.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></div></div>)}</div>{tracking.items.length > 0 && <div className="tracking-items"><b>Items in this order</b>{tracking.items.map((item, index) => <span key={index}>{item.name} <small>× {item.quantity} {item.variation}</small></span>)}</div>}</div>}
    </div>
    <div className="tracking-visual"><img src="/images/special-catalogue-page-20.jpg" alt="Surgical instruments in the JJ special catalogue" loading="lazy"/><div><Truck size={18}/><span>Track with your order number</span></div><PackageSearch className="tracking-watermark" size={52}/></div>
  </div></section>;
}

