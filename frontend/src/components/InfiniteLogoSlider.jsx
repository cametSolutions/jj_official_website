import { useState } from 'react';
import { partnerLogoUrl } from '../data/clients';

export default function InfiniteLogoSlider({ logos }) {
  const [failed, setFailed] = useState([]);
  const slides = logos.filter(logo => logo.image && !failed.includes(logo.image));
  if (!slides.length) return null;

  const loops = slides.length > 1;

  return <section className="medical-featured" aria-labelledby="partners-heading">
    <div className="wrap medical-section">
      <h2 className="partner-heading" id="partners-heading">Hospitals and partners</h2>
      <div className="partner-viewport" tabIndex={loops ? 0 : undefined} role="group" aria-label="Partner logos">
        <div className={loops ? 'partner-track partner-track-loop' : 'partner-track'} style={{ '--logo-count': slides.length }}>
          <ul className="partner-list">
            {slides.map(logo => <li key={logo.id}>
              <img src={partnerLogoUrl(logo.image)} alt={logo.name} width="150" height="75"
                onError={() => setFailed(images => [...images, logo.image])}/>
            </li>)}
          </ul>
          {loops && <ul className="partner-list partner-list-copy" aria-hidden="true">
            {slides.map(logo => <li key={logo.id}>
              <img src={partnerLogoUrl(logo.image)} alt="" width="150" height="75"/>
            </li>)}
          </ul>}
        </div>
      </div>
    </div>
  </section>;
}
