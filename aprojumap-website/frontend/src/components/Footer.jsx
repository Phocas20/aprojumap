import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import Logo from './Logo';
import { useSiteSettings } from '../SiteSettingsContext';

export default function Footer({ language = 'fr' }) {
  const { site } = useSiteSettings();
  const mapQuery = encodeURIComponent(site.address.join(', '));
  return (
    <footer className="ap-footer">
      <div className="container py-5">
        <div className="row g-5">
          <div className="col-lg-4">
            <Logo light />
            <p className="mt-3 ap-footer-text">
              Association pour la PROmotion des JUMelages et de l’Amitié entre les Peuples.
              Organisation rwandaise non gouvernementale, créée en 2004.
            </p>
          </div>
          <div className="col-6 col-lg-3">
            <h6 className="ap-footer-title">{language === "en" ? "Explore" : "Explorer"}</h6>
            <ul className="list-unstyled ap-footer-links">
              <li><Link to="/">{language === "en" ? "Home" : "Accueil"}</Link></li>
              <li><Link to="/about">{language === "en" ? "About us" : "Qui sommes-nous"}</Link></li>
              <li><Link to="/activities">{language === "en" ? "Activities" : "Nos activités"}</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/admin/login">{language === "en" ? "Admin area" : "Espace administrateur"}</Link></li>
            </ul>
          </div>
          <div className="col-lg-5" id="contact">
            <h6 className="ap-footer-title">{language === "en" ? "Contact us" : "Nous contacter"}</h6>
            <ul className="list-unstyled ap-footer-contact">
              <li><Mail size={18} /><a href={`mailto:${site.email}`}>{site.email}</a></li>
              <li><Phone size={18} /><a href={`tel:${site.phoneLink}`}>{site.phoneDisplay}</a></li>
              <li><MapPin size={18} /><span>{site.address.join(', ')}</span></li>
            </ul>
            <iframe
              className="ap-footer-map"
              title={language === "en" ? "Map to APROJUMAP office" : "Carte vers le siège d’APROJUMAP"}
              src={`https://maps.google.com/maps?q=${mapQuery}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a className="ap-footer-map-link" href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noreferrer">
              {language === "en" ? "Open in Google Maps" : "Ouvrir dans Google Maps"}
            </a>
          </div>
        </div>
      </div>
      <div className="ap-footer-bottom">
        
         <center> <span>© {new Date().getFullYear()} APROJUMAP. Tous droits réservés.</span></center>
          
        
      </div>
    </footer>
  );
}

