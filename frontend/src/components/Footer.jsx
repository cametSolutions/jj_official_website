import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Twitter } from 'lucide-react';
import './footer.css';

const website = 'https://jjinternationalinstruments.com';
const overseasEmail = 'info@myjjonline.com';
const quotePhones = [
  ['+91 480 273 5959', '+914802735959'],
  ['+91 480 273 5858', '+914802735858'],
];
const offices = [
  {
    title: 'Corporate office',
    company: 'International Instruments',
    address: 'Kinfra Park P.O., Koratty, Thrissur District, Kerala, India 680 309',
    phones: [['+91 94970 77 555', '+919497077555'], ['+91 98465 86 556', '+919846586556']],
    path: '/new-corporate-office-showroom/',
  },
  {
    title: 'Oman office',
    company: 'International Instruments',
    address: 'P.O. Box 487, P.C. 122, Building No. 579, Street No. 7723, Maabala Industrial Area, Muscat, Oman',
    phones: [['+968 9905 3791', '+96899053791']],
  },
  {
    title: 'USA office',
    company: 'International Instruments LLC',
    address: '1000 Centre Green Way, Suite 200, Cary, NC 27513',
    phones: [['+1 919 467 5278', '+19194675278']],
  },
  {
    title: 'UAE office',
    company: 'International Instruments',
    address: 'Al Shmookh Building, UAQ Free Trade Zone, Umm Al Quwain, UAE',
    phones: [['+971 50 757 1358', '+971507571358']],
  },
];

function Phones({ numbers }) {
  return numbers.map(([label, number]) => <a key={number} href={`tel:${number}`}>{label}</a>);
}

function Email({ address }) {
  return <a href={`mailto:${address}`}>{address}</a>;
}

export default function Footer() {
  return <footer className="jj-footer">
    <div className="wrap jj-footer-quote">
      <Link className="button" to="/contact">Get a quote</Link>
      <div><Phones numbers={quotePhones}/></div>
      <nav className="jj-footer-links" aria-label="Footer navigation">
        <Link to="/catalogue">Products</Link><Link to="/#specialties">Specialties</Link><Link to="/services">Services</Link><Link to="/admin">Admin</Link>
      </nav>
    </div>
    <div className="wrap jj-footer-offices">
      {offices.map((office, index) => <section key={office.title}>
        <h2>{office.title}</h2>
        <address>
          <strong>{office.company}</strong>
          <p>{office.path ? <a href={website + office.path}>{office.address}</a> : office.address}</p>
          <div className="jj-footer-phones"><Phones numbers={office.phones}/></div>
          {index > 0 && <Email address={overseasEmail}/>}
        </address>
      </section>)}
    </div>
    <dl className="wrap jj-footer-contacts">
      <div><dt>Customer care</dt><dd><Email address="jjcare@myjjonline.com"/><a href="tel:+919497066333">+91 94970 66 333</a></dd></div>
      <div><dt>Estimates</dt><dd><Email address="jjestimate@myjjonline.com"/></dd></div>
      <div><dt>Accounts</dt><dd><Email address="accounts@myjjonline.com"/></dd></div>
    </dl>
    <div className="jj-footer-base">
      <div className="wrap jj-footer-base-inner">
        <div>
          <div className="jj-footer-policies">
            <a href={website + '/refund-and-cancellation/'}>Cancellation and refund policy</a>
            <a href={website + '/privacy-policy/'}>Privacy policy</a>
          </div>
          <p>© {new Date().getFullYear()} JJ International Instruments. All rights reserved.</p>
        </div>
        <img className="jj-footer-cards" src="/images/payment-card-logos.png" width="768" height="132"
          loading="lazy" alt="Visa, Mastercard, American Express and Discover"/>
        <div className="jj-footer-social" aria-label="Social platforms shown on the original JJ website">
          <span role="img" aria-label="Facebook"><Facebook size={17}/></span>
          <span role="img" aria-label="LinkedIn"><Linkedin size={17}/></span>
          <span role="img" aria-label="Twitter"><Twitter size={17}/></span>
          <span role="img" aria-label="Instagram"><Instagram size={17}/></span>
        </div>
      </div>
    </div>
  </footer>;
}
