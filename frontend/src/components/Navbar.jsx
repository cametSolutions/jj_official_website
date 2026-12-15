import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { Link, NavLink } from 'react-router-dom';
import { ArrowUpRight, Headphones, Heart, Menu, ShoppingBag, X } from 'lucide-react';
import { catalogueLinks } from '../data/catalogue';
import { useStore } from '../store';

const mainLinks = [
  ['/', 'Home'],
  ['/catalogue', 'Products'],
  ['/#specialties', 'Specialties'],
  ['/about', 'About JJ'],
  ['/services', 'Manufacturing & services'],
  ['/tradeshows', 'Tradeshows'],
  ['/gallery', 'Gallery'],
  ['/contact', 'Contact'],
];
const menuGroup = { closed: {}, open: { transition: { staggerChildren: .035, delayChildren: .035 } } };
const menuItem = { closed: { opacity: 0, y: 8 }, open: { opacity: 1, y: 0 } };

export default function Navbar({ cartCount, onCart }) {
  const { categories, user } = useStore();
  const root = useRef(null);
  const toggle = useRef(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 12);
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', value => setScrolled(value > 12));

  useEffect(() => {
    if (!open) return;
    const dismiss = event => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  const close = () => setOpen(false);

  return <div ref={root} className={scrolled ? 'navbar-shell glass-navbar is-scrolled' : 'navbar-shell glass-navbar'} onKeyDown={event => {
    if (event.key === 'Escape' && open) {
      close();
      toggle.current?.focus();
    }
  }}>
    <header className="site-header wrap">
      <Link className="brand header-wordmark" to="/" onClick={close}>
        <img className="brand-logo" src="/images/jj-brand-mark.jpg" alt="" width="1116" height="1048"/>
        <span>JJ International Instruments</span>
      </Link>
      <div className="jj-header-actions">
      <button ref={toggle} className="jj-menu-toggle" type="button" onClick={() => setOpen(value => !value)}
        aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="primary-navigation">
        <AnimatePresence mode="wait" initial={false}>
          <m.span key={open ? 'close' : 'menu'} initial={reduced ? false : { rotate: -35, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }} exit={reduced ? undefined : { rotate: 35, opacity: 0 }}
            transition={{ duration: reduced ? 0 : .12 }} aria-hidden="true">
            {open ? <X size={19}/> : <Menu size={19}/>}
          </m.span>
        </AnimatePresence>
      </button>
      </div>
      <AnimatePresence initial={false}>
        {open && <m.nav id="primary-navigation" className="jj-menu-panel" aria-label="Main navigation"
          initial={reduced ? false : { opacity: 0, y: -12, scale: .99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: reduced ? 0 : .22 }}>
          <div className="jj-menu-content">
            <m.ul className="jj-menu-main" variants={menuGroup} initial={reduced ? false : 'closed'} animate="open">
              {mainLinks.map(([path, label]) => <m.li key={path} variants={reduced ? undefined : menuItem}>
                {path === '/#specialties' ? <Link to={path} onClick={close}>{label}<ArrowUpRight size={16}/></Link>
                  : <NavLink to={path} end={path === '/'} onClick={close}>{label}<ArrowUpRight size={16}/></NavLink>}
              </m.li>)}
            </m.ul>
            <div className="jj-menu-specialties">
              <h2>Shop by specialty</h2>
              <m.ul variants={menuGroup} initial={reduced ? false : 'closed'} animate="open">
                {categories.map(category => <m.li key={category.slug} variants={reduced ? undefined : menuItem}>
                  <Link to={`/catalogue?category=${encodeURIComponent(category.name)}`} onClick={close}>{category.name}</Link>
                </m.li>)}
              </m.ul>
              <a className="jj-menu-file" href={catalogueLinks.special} target="_blank" rel="noreferrer" onClick={close}>Special Orthopaedic Catalogue <ArrowUpRight size={14}/></a>
            </div>
          </div>
          <div className="jj-menu-account">
            {user ? <Link to="/account" onClick={close}>My orders</Link> : <>
              <Link to="/account" onClick={close}>Login</Link>
              <Link to="/account?mode=signup" onClick={close}>Sign up</Link>
            </>}
            <Link to="/wishlist" onClick={close}><Heart size={16}/> Wishlist</Link>
            <button className="bag-button" type="button" onClick={() => { close(); onCart(); }} aria-label={`Open cart with ${cartCount} items`}><ShoppingBag size={16}/> Cart <span>{cartCount}</span></button>
            <a href="tel:+919497066333"><Headphones size={16}/> Customer care</a>
          </div>
        </m.nav>}
      </AnimatePresence>
    </header>
  </div>;
}
