import { MessageCircle, Phone } from 'lucide-react';

export default function FloatingActions() {
  return <div className="floating-actions" aria-label="Contact JJ International Instruments">
    <a className="floating-action whatsapp-action" href="https://wa.me/919497066333?text=Hello%20JJ%20International%20Instruments%2C%20I%20have%20an%20enquiry." target="_blank" rel="noreferrer" aria-label="Chat with JJ International Instruments on WhatsApp">
      <MessageCircle size={19}/>
    </a>
    <a className="floating-action call-action" href="tel:+919497066333" aria-label="Call JJ International Instruments at +91 94970 66 333">
      <Phone size={18}/>
    </a>
  </div>;
}
