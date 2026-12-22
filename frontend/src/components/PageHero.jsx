import { ArrowUpRight, Scissors, MapPin, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import './pageHero.css';

function Letter() {
  return <svg className="letter-art" viewBox="0 0 520 390">
    <defs>
      <linearGradient id="letter-paper" x2=".9" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#f7eefc"/></linearGradient>
      <linearGradient id="letter-fold" x2="1" y2="1"><stop stopColor="#d1aff0"/><stop offset="1" stopColor="#8157ad"/></linearGradient>
    </defs>
    <path className="mail-trail" d="M18 215C-6 75 203 20 197 83C191 150 56 87 228 38S491 60 493 139" fill="none" stroke="#965bb7" strokeWidth="2" strokeDasharray="5 9"/>
    <g transform="rotate(-8 260 200)">
      <path d="M105 151 248 46Q260 37 272 46L415 151V334H105Z" fill="#684291"/>
      <g className="mail-note">
        <rect x="129" y="73" width="262" height="230" rx="12" fill="url(#letter-paper)"/>
        <text x="155" y="124" fill="#66398c" fontSize="33" fontWeight="800">JJ</text>
        <path d="M157 151H362M157 168H332M157 185H296" stroke="#d5c6e6" strokeWidth="7" strokeLinecap="round"/>
        <Scissors x="326" y="95" width="34" height="34" color="#9665b8" strokeWidth="1.5"/>
      </g>
      <path d="M105 151 260 250 415 151V325Q415 340 400 340H120Q105 340 105 325Z" fill="url(#letter-fold)"/>
      <path d="M107 333 241 231Q260 216 279 231L413 333Q410 340 400 340H120Q110 340 107 333" fill="#aa82d2"/>
      <path d="M107 333 241 231Q260 216 279 231L413 333" stroke="#ebd7ff" strokeWidth="2" fill="none"/>
    </g>
    <g className="send-seal">
      <circle cx="397" cy="267" r="49" fill="#432660" stroke="#f8f0fc" strokeWidth="5"/>
      <Send x="377" y="248" width="39" height="39" color="white" strokeWidth="1.6"/>
    </g>
  </svg>;
}

function Books() {
  return <div className="book-stack">
    {['hand-surgery','general-surgery','special'].map(name =>
      <img key={name} src={'/images/' + name + '-catalogue-cover.jpg'} alt=""/>)}
  </div>;
}

function Pass() {
  return <div className="show-pass">
    <div className="pass-ribbon"/><div className="pass-clip"/>
    <div className="pass-face">
      <div className="pass-slot"/>
      <div className="pass-brand"><b>JJ</b><span>International<br/>Instruments</span></div>
      <div className="pass-event">TRAUMACON<br/><em>Mumbai 2026</em></div>
      <div className="pass-stub"><MapPin size={19}/>13 – 16 AUG<div/></div>
    </div>
  </div>;
}

export default function PageHero({ variant, label, title, accent, description, href, action, children }) {
  const Art = { contact: Letter, gallery: Books, shows: Pass }[variant];
  const content = <>{action}<ArrowUpRight size={17}/></>;
  return <section className={'folio-hero folio-' + variant}>
    <div className="wrap folio-layout">
      <div className="folio-intro">
        <div className="folio-label">{label}</div>
        <h1>{title}<br/><em>{accent}</em></h1>
        <p>{description}</p>
        {href.startsWith('#') ? <a className="folio-link" href={href}>{content}</a>
          : <Link className="folio-link" to={href}>{content}</Link>}
      </div>
      <div className="folio-art" aria-hidden="true">
        <div className="folio-halo"/>
        <div className="folio-object">{children ?? <Art/>}</div>
      </div>
    </div>
  </section>;
}


