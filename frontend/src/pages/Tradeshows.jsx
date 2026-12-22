import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import PageHero from '../components/PageHero';

export default function Tradeshows() {
  return <main className="inner-page">
    <PageHero variant="shows" label="Meet JJ in person" title="Trade shows" accent="&amp; exhibitions."
      description="Meet the team behind the instruments. Ask where you can see the collection and discuss your requirements in person."
      href="/contact#enquiry" action="Ask about upcoming shows"/>
    <section className="wrap show-archive" aria-labelledby="archive-heading">
      <div className="folio-label">Event archive</div>
      <h2 id="archive-heading">Past exhibitions</h2>
      <article className="show-listing">
        <div className="show-dates"><strong>13–16</strong><span>August 2026</span></div>
        <div><h3>Traumacon 2026</h3><p><MapPin size={17}/>Mumbai, Maharashtra · India</p>
          <p>Hotel Hyatt Place, The Westin Mumbai Powai Lake</p></div>
        <span className="show-status">Past event</span>
      </article>
      <div className="show-invite">
        <div><h2>Planning a visit?</h2><p>Tell us your city and the instruments you’d like to see.</p></div>
        <Link className="folio-link" to="/contact#enquiry">Contact the team <ArrowUpRight size={17}/></Link>
      </div>
    </section>
  </main>;
}
