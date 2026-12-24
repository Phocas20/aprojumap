import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PageHero from '../components/PageHero';
import ContactForm from '../components/ContactForm';
import { useSiteSettings } from '../SiteSettingsContext';

export default function Contact() {
  const { site } = useSiteSettings();
  return (
    <>
      <Header />
      <main>
        <PageHero eyebrow="Contact" title="Parlons de votre projet">
          Une question, une idée de partenariat ou l’envie de rejoindre nos actions ? Contactez l’APROJUMAP.
        </PageHero>
        <section className="ap-section">
          <div className="container">
            <div className="row g-5">
              <div className="col-lg-5">
                <div className="d-grid gap-3">
                  <a className="ap-contact-card" href={`tel:${site.phoneLink}`}>
                    <span className="ap-icon ap-icon-orange"><Phone size={22} /></span>
                    <span><small>Téléphone</small><b>{site.phoneDisplay}</b></span>
                  </a>
                  <a className="ap-contact-card" href={`mailto:${site.email}`}>
                    <span className="ap-icon ap-icon-orange"><Mail size={22} /></span>
                    <span><small>E-mail</small><b>{site.email}</b></span>
                  </a>
                  <div className="ap-contact-card">
                    <span className="ap-icon ap-icon-orange"><MapPin size={22} /></span>
                    <span><small>Siège de l’association</small><b>{site.address.join(', ')}</b></span>
                  </div>
                </div>
              </div>
              <div className="col-lg-7"><ContactForm /></div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

