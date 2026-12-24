import React from 'react';
import { Link } from 'react-router-dom';
import {
  Target, Eye, MapPin,
  Users, Phone, Mail, CalendarDays
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PageHero from '../components/PageHero';
import SectionTitle from '../components/SectionTitle';
import { useSiteSettings } from '../SiteSettingsContext';

const history = [
  ['Décembre 2004', 'Création de l’association', 'L’APROJUMAP naît au Rwanda pour promouvoir les jumelages et l’amitié entre les peuples.'],
  ['20 décembre 2011', 'Reconnaissance légale', 'Arrêté ministériel No 181/08.11 accordant le statut légal à l’association.'],
  ['5 mars 2012', 'Publication officielle', 'L’arrêté est publié au Journal officiel No 10.'],
  ['2024', 'Une portée élargie', 'Plus de 12 000 personnes touchées dans 4 districts, avec 22 employés et 11 partenaires.']
];

export default function About() {
  const { site } = useSiteSettings();
  return (
    <>
      <Header />
      <main>
        <PageHero eyebrow="Qui sommes-nous ?" title="Association pour la PROmotion des JUMelages et de l’Amitié entre les Peuples">
          Une organisation rwandaise non gouvernementale, au service des communautés rurales de la Province du Sud.
        </PageHero>

        {/* Presentation */}
        <section className="ap-section">
          <div className="container">
            <div className="row g-5">
              <div className="col-lg-7">
                <SectionTitle eyebrow="Brève description" title="Qui est l’APROJUMAP ?" icon={Users} />
                <p>
                  L’Association pour la PROmotion des JUMelages et de l’Amitié entre les Peuples
                  (<strong>APROJUMAP</strong>) est une organisation rwandaise non gouvernementale créée en
                  décembre 2004. Elle jouit du statut légal par l’arrêté ministériel No 181/08.11 du 20/12/2011,
                  publié dans le Journal officiel No 10 du 05/03/2012.
                </p>
                <p>
                  Son siège est au Rwanda, Province du Sud, District de Huye, Secteur Mbazi,
                  Cellule Gatobotobo, Village Bigangara.
                </p>
              </div>
              <div className="col-lg-5">
                <aside className="ap-info-card">
                  <h3 className="h5">Siège de l’association</h3>
                  <ul className="list-unstyled ap-footer-contact ap-contact-dark mb-0">
                    <li><MapPin size={18} /><span>{site.address.join(', ')}</span></li>
                    <li><Phone size={18} /><a href={`tel:${site.phoneLink}`}>{site.phoneDisplay}</a></li>
                    <li><Mail size={18} /><a href={`mailto:${site.email}`}>{site.email}</a></li>
                  </ul>
                </aside>
              </div>
            </div>
          </div>
        </section>

        {/* Mission & vision */}
        <section className="ap-section ap-section-sand">
          <div className="container">
            <div className="row g-4">
              <div className="col-lg-6">
                <article className="ap-purpose ap-purpose-dark h-100">
                  <span className="ap-icon ap-icon-orange"><Target size={24} /></span>
                  <p className="ap-eyebrow ap-eyebrow-light mt-3">Notre mission</p>
                  <h2>Coopérer et entreprendre ensemble</h2>
                  <ul>
                    <li>Promotion des échanges de coopération socio-économique et culturelle entre les communautés.</li>
                    <li>Développement de l’entrepreneuriat individuel et solidaire en vue de lutter contre la pauvreté dans le milieu rural.</li>
                  </ul>
                </article>
              </div>
              <div className="col-lg-6">
                <article className="ap-purpose h-100">
                  <span className="ap-icon"><Eye size={24} /></span>
                  <p className="ap-eyebrow mt-3">Notre vision</p>
                  <h2>Une société où chacun vit bien</h2>
                  <p>
                    Envisager une société garantissant le bien-être de tous et chacun par l’éradication de la
                    pauvreté, notamment dans le milieu rural rwandais.
                  </p>
                </article>
              </div>
            </div>
          </div>
        </section>

        {/* Timeline */}
        <section className="ap-section">
          <div className="container">
            <SectionTitle eyebrow="Repères" title="Notre parcours" center icon={CalendarDays} />
            <ol className="ap-timeline">
              {history.map(([date, title, text]) => (
                <li key={date}><span className="ap-timeline-date">{date}</span><h3 className="h5">{title}</h3><p>{text}</p></li>
              ))}
            </ol>
          </div>
        </section>

      </main>
      <Footer />
    </>
  );
}




