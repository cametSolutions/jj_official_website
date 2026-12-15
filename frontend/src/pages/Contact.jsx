import { useState } from 'react';
import { ArrowUpRight, Check, LoaderCircle, Mail, MapPin, Phone, Send } from 'lucide-react';
import { api } from '../store';
import ContactWorldMap from '../components/ContactWorldMap';
import './contact.css';

const channels = [
  { icon: Phone, type: 'phone', label: 'Customer care', value: '+91 94970 66 333', href: 'tel:+919497066333' },
  { icon: Phone, type: 'phone', label: 'Get a quote', value: '+91 480 273 5959 / 5858', href: 'tel:+914802735959' },
  { icon: Mail, type: 'mail', label: 'Email our team', value: 'Send an enquiry', href: 'mailto:jjcare@myjjonline.com' },
  { icon: MapPin, label: 'Made in', value: 'Kerala, India' },
];

function trackPointer(event) {
  if (event.pointerType !== 'mouse' || !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
  const element = event.currentTarget;
  const box = element.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width - .5;
  const y = (event.clientY - box.top) / box.height - .5;
  element.style.setProperty('--jj-x', x.toFixed(3));
  element.style.setProperty('--jj-y', y.toFixed(3));
}

function resetPointer({ currentTarget }) {
  currentTarget.style.removeProperty('--jj-x');
  currentTarget.style.removeProperty('--jj-y');
}

function ContactHero() {
  return <div className="jj-contact-hero-shell" onPointerMove={trackPointer} onPointerLeave={resetPointer}>
    <div className="jj-contact-atmosphere" aria-hidden="true">
      <div className="jj-contact-beam"/>
      <div className="jj-contact-dust"/>
      <svg className="jj-contact-forceps" viewBox="0 0 180 240">
        <defs><linearGradient id="jj-contact-steel" x2="1" y2="1"><stop stopColor="var(--editorial-accent)"/><stop offset=".5" stopColor="var(--editorial-lavender)"/><stop offset="1" stopColor="var(--editorial-muted)"/></linearGradient></defs>
        <path pathLength="1" d="M88 202Q46 129 38 29L47 17Q61 127 91 170Q120 122 133 17L142 29Q134 129 94 202L91 220Z"/>
        <path pathLength="1" d="m48 52 9-2m-7 13 9-2m-7 13 9-2m62-24 8 2m-10 9 8 2m-10 9 8 2"/>
      </svg>
    </div>
    <section className="contact-hero wrap" aria-labelledby="jj-contact-title">
      <div>
        <div className="eyebrow"><span className="eyebrow-line"/> WE’RE HERE TO HELP</div>
        <h1 id="jj-contact-title"><span className="jj-contact-mask"><span>Let’s talk</span></span><span className="jj-contact-mask"><em>instruments.</em></span></h1>
        <p>Product question, custom idea, or a simple hello — our team would love to hear from you.</p>
        <div className="breadcrumbs">Home <span>/</span> Contact</div>
      </div>
      <div className="contact-info">
        {channels.map(({ icon: Icon, type, label, value, href }, index) => {
          const content = <><Icon className={type ? 'jj-contact-' + type : undefined} aria-hidden="true"/><span><small>{label}</small><b>{value}</b></span>{href && <ArrowUpRight className="jj-contact-arrow" aria-hidden="true"/>}</>;
          const style = { '--jj-card-order': index };
          return href
            ? <a key={label} href={href} style={style} onPointerMove={trackPointer} onPointerLeave={resetPointer}>{content}</a>
            : <div key={label} className="contact-location" style={style}>{content}</div>;
        })}
      </div>
    </section>
  </div>;
}

function Field({ label, name, as: Control = 'input', children, ...props }) {
  const id = 'jj-contact-' + name;
  return <label className="jj-contact-field" htmlFor={id}>
    <Control id={id} name={name} {...props}>{children}</Control>
    <span>{label}</span><Check size={14} aria-hidden="true"/>
  </label>;
}

function SuccessBurst() {
  return <div className="contact-success" role="status">
    <div className="jj-contact-success-art" aria-hidden="true">
      <svg viewBox="0 0 48 48"><circle pathLength="1" cx="24" cy="24" r="21"/><path pathLength="1" d="m14 24 7 7 14-15"/></svg>
      <Send size={17} className="jj-contact-plane"/>
      {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ '--jj-ray': i * 45 + 'deg' }}/>)}
    </div>
    <h3>Your enquiry is on its way</h3><p>Our team will respond shortly.</p>
  </div>;
}

export default function Contact() {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const customer = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      customer.message = [customer.subject, customer.product, customer.message].filter(Boolean).join(' — ');
      await api('/orders', { method: 'POST', body: JSON.stringify({ customer, items: [] }) });
      setDone(true);
    } catch (err) {
      setError(err.message || 'Could not send your message.');
    } finally {
      setBusy(false);
    }
  };

  return <main className="inner-page jj-contact">
    <ContactHero/>
    <ContactWorldMap/>
    <section className="wrap contact-form-section" data-reveal aria-labelledby="jj-contact-form-title">
      <div data-reveal-item>
        <div className="section-kicker">A NOTE TO OUR TEAM</div>
        <h2 id="jj-contact-form-title"><span>How can we</span><br/><em>help you?</em></h2>
        <p>Tell us a little about what you’re looking for. We’ll be in touch to take it forward.</p>
      </div>
      <div className="jj-contact-form-panel" data-reveal-item>
        {done ? <SuccessBurst/> : <form className="contact-form" onSubmit={submit} aria-busy={busy}>
          <div className="form-split">
            <Field label="Your name" name="name" required placeholder="Full name" autoComplete="name"/>
            <Field label="Work email" name="email" required type="email" placeholder="you@hospital.com" autoComplete="email"/>
          </div>
          <div className="form-split">
            <Field label="Phone" name="phone" type="tel" placeholder="+91" autoComplete="tel"/>
            <Field label="Hospital / organisation" name="organisation" placeholder="Organisation name" autoComplete="organization"/>
          </div>
          <Field label="What can we help with?" name="subject" as="select">
            <option>Product enquiry</option><option>Custom instrument design</option><option>Catalogue request</option><option>Other</option>
          </Field>
          <Field label="Instrument or item code" name="product" placeholder="Optional"/>
          <Field label="Your message" as="textarea" name="message" rows="5" required placeholder="Tell us about the instrument, specialty, or idea…"/>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-dark jj-contact-submit" type="submit" disabled={busy}
            onPointerMove={trackPointer} onPointerLeave={resetPointer}>
            {busy ? <>Sending… <LoaderCircle size={16} className="jj-contact-spinner" aria-hidden="true"/></> : <>Send your enquiry <ArrowUpRight size={16} aria-hidden="true"/></>}
          </button>
          <small className="form-privacy">By submitting, you agree that our team may contact you about this enquiry.</small>
        </form>}
      </div>
    </section>
    <div className="wrap jj-contact-ending" data-reveal><p data-reveal-item>Every instrument starts with a conversation.</p></div>
  </main>;
}
