import { useEffect, useState } from 'react';
import MediaField from '../components/MediaField';
import './admin.css';
import { api, useStore } from '../store';

const tabs = { products: 'Products', catalogues: 'Catalogues', categories: 'Categories', orders: 'Orders', enquiries: 'Enquiries', customers: 'Customers', logos: 'Client logos', banners: 'Banners', testimonials: 'Testimonials' };
const statuses = { received: 'Received', processing: 'Processing', dispatched: 'Dispatched', delivered: 'Delivered' };
const fields = {
  products: [['code', 'Product code'], ['category', 'Category'], ['detail', 'Description and specifications'], ['image', 'Main image URL'], ['images', 'Gallery image URLs, one per line'], ['variations', 'Sizes, one per line'], ['inventory', 'Inventory'], ['price', 'Price (INR)'], ['tag', 'Label']],
  categories: [['image', 'Image URL'], ['catalog', 'Catalogue URL']],
  catalogues: [['image', 'Cover image URL'], ['catalog', 'PDF URL']],
  logos: [['image', 'Logo URL']],
  banners: [['detail', 'Supporting copy'], ['image', 'Image URL']],
  testimonials: [['detail', 'Approved testimonial text']],
};

export default function Admin() {
  const { user, refresh, refreshAccount } = useStore();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('products');
  const [active, setActive] = useState(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(0);
  const [search, setSearch] = useState('');
  useEffect(() => { if (active) document.querySelector('.admin-editor')?.scrollIntoView({block:'start'}); }, [active]);
  const load = () => api('/admin').then(setData);
  useEffect(() => {
    if (user?.role === 'admin') load().catch(error => setNotice(error.message));
  }, [user?.role]);
  async function save(event) {
    event.preventDefault();
    if (pending || busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setNotice('');
    try {
      const body = Object.fromEntries(form);
      if (tab === 'orders' || tab === 'enquiries') {
        await api('/admin/orders/' + encodeURIComponent(active.id), { method: 'PATCH', body: JSON.stringify(body) });
      } else {
        const id = active.id || active.slug || body.recordId || crypto.randomUUID();
        if (body.recordId && data[tab].some(item => item.slug === id)) throw new Error('That identifier is taken.');
        for (const field of ['inventory', 'price']) {
          if (field in body) body[field] = body[field] === '' ? null : Number(body[field]);
        }
        for (const field of ['variations', 'images']) {
          if (field in body) body[field] = body[field].split('\n');
        }
        body.archived = form.has('archived');
        await api('/admin/records/' + tab + '/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify(body) });
      }
      setActive(null);
      await Promise.all([load(), refresh()]);
      setNotice('Changes saved.');
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  }
  async function authenticate(event) {
    event.preventDefault();
    const login = event.currentTarget.tagName === 'FORM';
    setBusy(true);
    setNotice('');
    try {
      const body = login ? JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))) : undefined;
      await api(login ? '/login' : '/logout', { method: 'POST', body });
      setData(null);
      setActive(null);
      await refreshAccount();
    } catch (err) { setNotice(err.message); }
    finally { setBusy(false); }
  }
  if (user?.role !== 'admin') return <main className="wrap shop-page admin-login">
    <form className="commerce-form" onSubmit={authenticate}>
      <strong>JJ INTERNATIONAL INSTRUMENTS</strong>
      <h1>Admin sign in</h1>
      <label>Username<input name="username" autoComplete="username" required/></label>
      <label>Password<input type="password" name="password" autoComplete="current-password" required/></label>
      <p role="alert">{notice}</p>
      <button disabled={busy || !!pending} className="button button-dark">Sign in</button>
    </form>
  </main>;
  const orderTab = tab === 'orders' || tab === 'enquiries';
  const list = orderTab ? data?.orders.filter(item => (item.type === 'enquiry' || !item.items?.length) === (tab === 'enquiries')) : data?.[tab];
  const entries = list?.filter(item => [item.name,item.category,item.code,item.orderNumber,item.email,item.customer?.name].join(' ').toLowerCase().includes(search.trim().toLowerCase()));
  return <main className="wrap shop-page admin-panel">
    <div className="shop-actions"><h1>Administration</h1><button disabled={busy || !!pending} className="text-link" onClick={authenticate}>Sign out</button></div>
    <nav className="admin-tabs" aria-label="Administration sections">{Object.entries(tabs).map(([key, title]) => <button key={key} disabled={busy || !!pending} aria-pressed={tab === key} onClick={() => { setSearch(''); setTab(key); setActive(null); setNotice(''); }} className="button button-outline">{title}</button>)}</nav>
    <div className="shop-actions"><h2>{tabs[tab]} ({entries?.length ?? 0})</h2><input type="search" placeholder="Search records" aria-label="Search records" value={search} onChange={e => setSearch(e.target.value)}/>{fields[tab] && data && <button className="button button-dark" disabled={busy || !!pending} onClick={() => setActive({})}>Add {tab === 'categories' ? 'category' : tabs[tab].slice(0,-1).toLowerCase()}</button>}</div>
    <p role="status">{notice}</p>
    {active && <form key={active.id || active.slug || 'new'} className="commerce-form admin-editor" onSubmit={save}>
      {orderTab ? <>
        <h3>{active.orderNumber}</h3><p>{active.customer.name} · {active.customer.email}</p><p>{[active.customer.phone, active.customer.organisation, active.customer.address].filter(Boolean).join(' · ')}</p><p>{active.customer.message}</p>
        <ul>{active.items.map((item, index) => <li key={index}>{item.name} ({item.code}) × {item.quantity} {item.variation}</li>)}</ul>
        <label>Status<select name="status" defaultValue={active.status}>{Object.entries(statuses).map(([key,label]) => <option value={key} key={key}>{label}</option>)}</select></label>
        <label>Tracking update<textarea name="message" maxLength={1000}/></label>
      </> : <>
        {tab === 'categories' && !active.id && !active.slug && <label>Identifier<input required name="recordId" pattern={String.raw`[A-Za-z0-9\-]{1,80}`} placeholder="e.g. instrument-code"/></label>}
        <label>Name<input required name="name" defaultValue={active.name}/></label>
        {fields[tab].map(([field, label]) => ['image','images','catalog'].includes(field) ? <MediaField key={field} field={field} label={label} initial={active[field]} setPending={setPending}/> : <label key={field}>{label}{
          field === 'category' ? <select name={field} defaultValue={active.category} required><option value="">Choose a category</option>{data.categories.map(item => <option key={item.slug}>{item.name}</option>)}</select>
          : ['detail', 'images', 'variations'].includes(field) ? <textarea name={field} rows={3} defaultValue={Array.isArray(active[field]) ? active[field].join('\n') : active[field]}/>
          : <input name={field} type={['price', 'inventory'].includes(field) ? 'number' : 'text'} min={0} step={field === 'price' ? '0.01' : undefined} defaultValue={active[field] ?? ''}/>
        }</label>)}
        <label className="admin-check"><input type="checkbox" name="archived" defaultChecked={active.archived}/> Archive this record</label>
      </>}
      <p role="status">{notice}</p><div className="shop-actions"><button className="button button-dark" disabled={busy || !!pending}>Save changes</button><button type="button" className="button button-outline" disabled={busy || !!pending} onClick={() => setActive(null)}>Cancel</button></div>
    </form>}
    {data && !entries?.length && <p>No records yet.</p>}
    {entries?.map(item => <article className="history-row admin-row" key={item.id || item.slug}>{item.image && <img loading="lazy" alt="" src={item.image}/>}<div><strong>{item.name || item.orderNumber}</strong><p>{item.code || item.email || (item.customer && item.customer.name)} {item.archived && ' · Archived'} {item.status && ' · ' + (statuses[item.status] || item.status)}</p></div>{tab !== 'customers' && <button className="text-link" disabled={busy || !!pending} onClick={() => setActive(item)}>Edit</button>}</article>)}
  </main>;
}


