import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, CheckCircle2 } from 'lucide-react';
import { api, useStore } from '../store';

export const lineKey = item => JSON.stringify([item.id, item.variation || '']);
export default function QuoteDrawer({ open, onClose, cart, setCart, type, setType }) {
  const { user, refreshAccount } = useStore();
  const dialog = useRef(null);
  const pending = useRef(null);
  const [checkout, setCheckout] = useState(false);
  const [order, setOrder] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal();
    if (!open && dialog.current.open) dialog.current.close();
    if (!open) {
      setCheckout(false);
      setOrder('');
      setError('');
    }
  }, [open]);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const customer = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const body = JSON.stringify({ customer, type, items: cart.map(({ id, variation, quantity }) => ({ id, variation, quantity })) });
      if (pending.current?.body !== body) pending.current = { body, key: crypto.randomUUID() };
      const result = await api('/orders', { method: 'POST', body, headers: { 'Idempotency-Key': pending.current.key } });
      pending.current = null;
      setCart([]);
      setOrder(result.orderNumber);
      if (user) refreshAccount().catch(() => {});
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }
  return <dialog ref={dialog} className="commerce-drawer" onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="drawer-head"><h2>{order ? 'Request received' : checkout ? 'Checkout' : 'Your cart'}</h2><button className="icon-button" disabled={busy} onClick={onClose} aria-label="Close cart"><X/></button></div>
    {order ? <div className="quote-success" aria-live="polite"><CheckCircle2 size={40}/><p>Keep this order reference for your records.</p><strong>{order}</strong><Link className="button button-dark" onClick={onClose} to={'/tracking?order=' + encodeURIComponent(order)}>Track request</Link></div> : cart.length ? <>
      {!checkout && <div className="drawer-items">{cart.map(item => <div className="drawer-item" key={lineKey(item)}><img className="cart-photo" src={item.image} alt=""/><div className="item-info"><b>{item.name}</b><span>{item.code} {item.variation}</span><label>Quantity<input type="number" aria-label={'Quantity for ' + item.name} min="1" max="999" value={item.quantity} onChange={event => { const value = event.target.value; setCart(items => items.map(entry => lineKey(entry) === lineKey(item) ? { ...entry, quantity: value === '' ? '' : Math.min(999, Math.max(1, Math.floor(Number(value)))) } : entry)); }}/></label></div><button className="remove-item" onClick={() => setCart(items => items.filter(entry => lineKey(entry) !== lineKey(item)))}>Remove</button></div>)}
      <button className="button button-dark" disabled={cart.some(item => !item.quantity)} onClick={() => setCheckout(true)}>{type === 'quote' ? 'Continue to quote request' : 'Continue to checkout'}</button></div>}
      {checkout && <form className="quote-form commerce-form" onSubmit={submit}>
        <button className="text-link" type="button" disabled={busy} onClick={() => setCheckout(false)}>Back to cart</button>
        <label>Request type<select value={type} onChange={event => setType(event.target.value)}><option value="order">Order request</option><option value="quote">Request a quote</option><option value="bulk">Bulk order</option></select></label>
        <label>Full name<input required name="name" autoComplete="name" minLength={2} defaultValue={user?.name}/></label>
        <label>Work email<input required name="email" type="email" autoComplete="email" defaultValue={user?.email} readOnly={!!user}/></label>
        <label>Phone<input name="phone" autoComplete="tel"/></label>
        <label>Hospital or organisation<input name="organisation" autoComplete="organization"/></label>
        <label>Delivery address<textarea name="address" autoComplete="street-address" maxLength={500}/></label>
        <label>Additional requirements<textarea name="message" maxLength={2000}/></label>
        <p>JJ will confirm availability, pricing and delivery before payment.</p>
        {error && <p role="alert" className="form-error">{error}</p>}
        <button className="button button-dark" disabled={busy}>{busy ? 'Submitting…' : 'Submit request'}</button>
      </form>}
    </> : <div className="empty-quote"><h3>Your cart is empty</h3><Link className="text-link" onClick={onClose} to="/catalogue">Browse instruments</Link></div>}
  </dialog>;
}


