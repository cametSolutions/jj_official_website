import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, useStore } from '../store';
import ProductGrid from '../components/ProductGrid';

const legacy = 'https://jjinternationalinstruments.com';
export function Wishlist({ onAdd }) {
  const { products, saved } = useStore();
  const entries = products.filter(item => saved.includes(item.id));
  return <main className="wrap shop-page"><h1>Wishlist</h1>{entries.length ? <ProductGrid products={entries} onAdd={onAdd}/> : <p>Your wishlist is empty. <Link className="text-link" to="/catalogue">Explore instruments</Link></p>}</main>;
}

export default function Account() {
  const { user, refreshAccount } = useStore();
  const [searchParams] = useSearchParams();
  const register = searchParams.get('mode') === 'signup';
  const [error, setError] = useState('');
  const [errorMode, setErrorMode] = useState(register);
  const [busy, setBusy] = useState(false);
  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setErrorMode(register);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await api(register ? '/register' : '/login', { method: 'POST', body: JSON.stringify(values) });
      await refreshAccount();
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  };
  async function logout() {
    try { await api('/logout', { method: 'POST' }); await refreshAccount(); }
    catch (failure) { setError(failure.message); }
  }
  return <main className="wrap shop-page">
    <h1>{user ? 'Your account' : register ? 'Create an account' : 'Sign in'}</h1>
    {error && (user || errorMode === register) && <p role="alert" className="form-error">{error}</p>}
    {user ? <>
      <p>{user.name} · {user.email}</p>
      <div className="shop-actions"><Link className="button button-outline" to="/wishlist">Wishlist</Link>{user.role === 'admin' && <Link className="button button-dark" to="/admin">Administration</Link>}<button className="button button-outline" onClick={logout}>Sign out</button></div>
      <h2>Order history</h2>
      {user.orders.length ? user.orders.map(order => <article className="history-row" key={order.id}><h3>{order.orderNumber}</h3><p>{order.type || 'order'} · {new Date(order.createdAt).toLocaleDateString('en-IN')}</p><ul>{order.items.map((item, index) => <li key={index}>{item.name} × {item.quantity} {item.variation}</li>)}</ul><Link className="text-link" to={'/tracking?order=' + encodeURIComponent(order.orderNumber)}>Track request</Link></article>) : <p>Orders placed while signed in will appear here.</p>}
    </> : <>
      <form key={register ? 'signup' : 'login'} className="commerce-form account-form" onSubmit={submit}>
        {register && <label>Name<input name="name" required minLength={2} maxLength={120} autoComplete="name"/></label>}
        <label>Email<input type="email" name="email" required autoComplete="username"/></label>
        <label>Password<input type="password" name="password" required minLength={register ? 12 : 1} maxLength={128} autoComplete={register ? 'new-password' : 'current-password'}/></label>
        <button className="button button-dark" disabled={busy}>{register ? 'Create account' : 'Sign in'}</button>
      </form>
      <p><Link className="text-link" to={register ? '/account' : '/account?mode=signup'}>{register ? 'Sign in' : 'Create an account'}</Link></p>
      <p><a className="text-link" href={legacy + '/login/'}>Sign in to the original JJ website</a></p>
    </>}
  </main>;
}

