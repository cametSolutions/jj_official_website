import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

import { useSearchParams } from 'react-router-dom';
import './delivery.css';
import { api } from '../store';

export default function OrderTracker() {
  const [params] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get('order') || '');
  const [tracking, setTracking] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    if (!orderNumber.trim()) { setError('Enter your order ID.'); return; }
    setBusy(true); setError(''); setTracking(null);
    try {
      const data = await api('/orders/' + encodeURIComponent(orderNumber.trim()) + '/tracking');
      setTracking(data);
    } catch (err) {
      setError(err instanceof SyntaxError || err instanceof TypeError ? "Tracking is temporarily unavailable. Please try again." : err.message || 'Tracking is temporarily unavailable. Please try again.');
    } finally { setBusy(false); }
  };

  return <section className="tracking-section" id="track-order"><div className="wrap tracking-grid">
    <div className="tracking-copy">
      <div className="section-kicker">JJ International Instruments</div>
      <h1>Track your <em>order.</em></h1>
      <p>Enter the order ID from your JJ confirmation to see the latest update.</p>
      <form onSubmit={submit} aria-busy={busy}>
        <label htmlFor="order-number">Order ID</label>
        <div className="tracking-form">
          <input id="order-number" required maxLength={100} value={orderNumber} disabled={busy}
            onChange={event => { setOrderNumber(event.target.value); setError(''); setTracking(null); }}
            placeholder="e.g. JJ-20261209-AB12CD34" />
          <button className="button button-dark" disabled={busy}>{busy ? 'Checking…' : <>Submit <ArrowRight size={16}/></>}</button>
        </div>
      </form>
      {error && <p className="tracking-error" role="alert">{error}</p>}
      <p><a className="text-link" href="https://jjinternationalinstruments.com/tracking/">Ordered on the original JJ website?</a></p>
      {tracking && <div className="tracking-result" aria-live="polite"><div className="tracking-result-head"><span className="tracking-status-icon"><CheckCircle2 size={19}/></span><div><small>ORDER {tracking.orderNumber}</small><b>{tracking.statusLabel}</b></div></div><div className="tracking-timeline">{tracking.updates.map((update, index) => <div className="tracking-update" key={`${update.at}-${index}`}><span className="tracking-update-dot"/><div><b>{update.label}</b><p>{update.message}</p><small>{new Date(update.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small></div></div>)}</div>{tracking.items.length > 0 && <div className="tracking-items"><b>Items in this order</b>{tracking.items.map((item, index) => <span key={index}>{item.name} <small>× {item.quantity} {item.variation}</small></span>)}</div>}</div>}
    </div>
    <div className="parcel-scene" aria-hidden="true">
      <svg viewBox="0 0 480 390" fill="none">
        <ellipse cx="240" cy="328" rx="112" ry="17" fill="#643390" opacity=".15"/>
        <path d="M44 254C-10 93 235 20 380 99S465 376 224 348" stroke="#9062b6" strokeWidth="2" strokeDasharray="6 9" className="delivery-route"/>
        <g fill="#7546a0" stroke="white" strokeWidth="5">
          <circle cx="44" cy="254" r="10"/><circle cx="380" cy="99" r="10"/><circle cx="224" cy="348" r="10"/>
        </g>
        <g className="delivery-box" strokeLinejoin="round">
          <path fill="#b387d4" d="M116 131 239 185V312L116 254Z"/>
          <path fill="#79519f" d="M239 185 364 131V254L239 312Z"/>
          <path fill="#e1c2f4" d="M116 131 240 79 364 131 239 185Z"/>
          <path fill="#fff1cc" d="M164 110 192 99 317 151 289 163Z"/>
          <path fill="#efcf95" d="M289 163 317 151V188L289 201Z"/>
          <g transform="matrix(1 .45 0 1 136 175)">
            <rect width="77" height="58" rx="4" fill="#fffaf5"/>
            <text x="9" y="24" fontSize="21" fontWeight="800" fill="#55386f">JJ</text>
            <path d="M10 33H67M10 39H51M10 45H61" stroke="#896ca0" strokeWidth="3"/>
          </g>
          <path d="M310 258V223M300 237 310 223 320 228M338 245V210M328 224 338 210 348 215" stroke="#e7d7f9" strokeWidth="4"/>
        </g>
        <g className="delivery-pin">
          <path fill="#67378c" d="M240 111Q202 72 202 49a38 38 0 1 1 76 0q0 23-38 62Z"/>
          <circle cx="240" cy="49" r="15" fill="#fff9f3"/>
        </g>
      </svg>
    </div>
  </div></section>;
}
