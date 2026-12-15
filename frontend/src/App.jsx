import { AnimatePresence, LazyMotion, domMax, m, useReducedMotion } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import ScrollReveal from './components/ScrollReveal';
import SmoothScroll from './components/SmoothScroll';
import Footer from './components/Footer';
import QuoteDrawer, { lineKey } from './components/QuoteDrawer';
import OrderTracker from './components/OrderTracker';
import Home from './pages/Home';
import Catalogue from './pages/Catalogue';
import Product from './pages/Product';
import Account, { Wishlist } from './pages/Account';
import About from './pages/About';
import Services from './pages/Services';
import Contact from './pages/Contact';
import Tradeshows from './pages/Tradeshows';
import Gallery from './pages/Gallery';
import FloatingActions from './components/FloatingActions';
import { StoreProvider } from './store';

const Admin = lazy(() => import('./pages/Admin'));
const DesignLayouts = lazy(() => import('./pages/DesignLayouts'));

export default function App() {
  return <StoreProvider><LazyMotion features={domMax}><Storefront/></LazyMotion></StoreProvider>;
}

function Storefront() {
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('jj-quote-list') || '[]');
      return Array.isArray(saved) ? saved.filter(item => item?.id) : [];
    } catch { return []; }
  });
  const [drawer, setDrawer] = useState(false);
  const [type, setType] = useState('order');
  const location = useLocation();
  const reduced = useReducedMotion();
  useEffect(() => { localStorage.setItem('jj-quote-list', JSON.stringify(cart)); }, [cart]);
  const add = (product, { quantity = 1, variation = '', type = 'order', openDrawer = true } = {}) => {
    const line = { ...product, quantity, variation };
    setCart(items => {
      const existing = items.find(item => lineKey(item) === lineKey(line));
      return existing ? items.map(item => item === existing ? { ...item, quantity: Math.min(999, Number(item.quantity) + quantity) } : item) : [...items, line];
    });
    setType(type);
    if (openDrawer) setDrawer(true);
  };
  const count = cart.reduce((total, item) => total + Number(item.quantity), 0);
  return <><div id="top"/><a className="skip-link" href="#main-content">Skip to content</a>
    <Navbar cartCount={count} onCart={() => setDrawer(true)}/>
    <SmoothScroll locked={drawer}/>
    <div id="main-content" className="animated-page-root">
      <AnimatePresence mode="popLayout" initial={false}>
        <m.div key={location.pathname} initial={reduced ? false : { opacity: .72, y: 5 }}
          animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: reduced ? 0 : .2 }}>
          <ScrollReveal route={location.pathname}>
            <Suspense fallback={<main className="wrap shop-page" role="status">Loading…</main>}><Routes location={location}>
        <Route path="/" element={<Home onAdd={add}/>}/>
        <Route path="/designs" element={<DesignLayouts/>}/>
        <Route path="/catalogue" element={<Catalogue onAdd={add} cartCount={count} onCart={() => setDrawer(true)}/>}/>
        <Route path="/products/:id" element={<Product onAdd={add}/>}/>
        <Route path="/account" element={<Account/>}/>
        <Route path="/wishlist" element={<Wishlist onAdd={add}/>}/>
        <Route path="/tracking" element={<main><OrderTracker key={location.search}/></main>}/>
        <Route path="/admin" element={<Admin/>}/>
        <Route path="/about" element={<About/>}/>
        <Route path="/services" element={<Services/>}/>
        <Route path="/tradeshows" element={<Tradeshows/>}/>
        <Route path="/gallery" element={<Gallery/>}/>
        <Route path="/contact" element={<Contact/>}/>
        <Route path="*" element={<main className="wrap shop-page"><h1>Page unavailable</h1><Link className="text-link" to="/">Return home</Link></main>}/>
      </Routes></Suspense>
          </ScrollReveal>
        </m.div>
      </AnimatePresence>
    </div>
    <Footer/><FloatingActions/><QuoteDrawer open={drawer} onClose={() => setDrawer(false)} cart={cart} setCart={setCart} type={type} setType={setType}/>
  </>;
}



