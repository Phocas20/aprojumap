import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, HeartHandshake, Sprout, Users, Globe2, Droplets, Scale,
  HeartPulse, Handshake, MapPin, Leaf, Coins, Target, Eye, Mountain, Landmark, BarChart3, Newspaper,
  CalendarDays, ShieldCheck, Mail, Phone
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PostCard from '../components/PostCard';
import SectionTitle from '../components/SectionTitle';
import { api, imageSrc } from '../api/client';
import { useSiteSettings } from '../SiteSettingsContext';

export const interventionAreas = [
  { icon: Sprout, title: 'Sécurité alimentaire', text: 'Agriculture familiale et agro-écologie pour renforcer la production et la résilience des ménages.' },
  { icon: Leaf, title: 'Environnement et changement climatique', text: 'Protection de l’environnement et adaptation aux effets du changement climatique.' },
  { icon: Droplets, title: 'Eau et assainissement', text: 'Accès à l’eau potable et promotion des bonnes pratiques d’hygiène et d’assainissement.' },
  { icon: Scale, title: 'Droits humains, genre et équité', text: 'Promotion des droits humains, de l’égalité et de la participation de toutes et tous.' },
  { icon: HeartPulse, title: 'Santé et éducation', text: 'Contribution au bien-être des communautés par la santé et l’éducation.' },
  { icon: Handshake, title: 'Jumelages et cohésion socioculturelle', text: 'Échanges entre les peuples et cohésion socioculturelle inclusive.' },
  { icon: Coins, title: 'Micro-finances et entrepreneuriat', text: 'Micro-finances communautaires et développement de l’entrepreneuriat individuel et solidaire.' }
];

const interventionAreasEnglish = [
  { title: 'Food security', text: 'Family farming and agroecology to strengthen household production and resilience.' },
  { title: 'Environment and climate change', text: 'Protecting the environment and adapting to the effects of climate change.' },
  { title: 'Water and sanitation', text: 'Access to clean water and better hygiene and sanitation practices.' },
  { title: 'Human rights, gender and equality', text: 'Promoting human rights, equality and participation for everyone.' },
  { title: 'Health and education', text: 'Supporting community well-being through health and education.' },
  { title: 'Twinning and social cohesion', text: 'People-to-people exchanges and inclusive social and cultural cohesion.' },
  { title: 'Microfinance and entrepreneurship', text: 'Community microfinance and individual and collective entrepreneurship.' }
];
export default function Home() {
  const { site } = useSiteSettings();
  const [posts, setPosts] = useState([]);
  const [galleryPosts, setGalleryPosts] = useState([]);
  const [state, setState] = useState('loading');
  const [welcomePhotoIndex, setWelcomePhotoIndex] = useState(0);
  const welcomeSlides = galleryPosts.flatMap((post) => (post.images || []).map((image) => ({
    id: image.id,
    postId: post.id,
    src: imageSrc(image.url),
    alt: post.title,
    title: post.title,
    caption: post.excerpt || post.content
  })));
  const activeWelcomeSlide = welcomeSlides[welcomePhotoIndex] || null;
  const [language, setLanguage] = useState(() => window.localStorage.getItem('aprojumap-language') || 'fr');
  const isEnglish = language === 'en';
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const changeLanguage = (event) => {
    const nextLanguage = event.target.value;
    setLanguage(nextLanguage);
    window.localStorage.setItem('aprojumap-language', nextLanguage);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      api('/posts?limit=3&imageLimit=1'),
      api('/posts?withImages=true&limit=10&imageLimit=1')
    ])
      .then(([latest, featured]) => {
        if (active) {
          setPosts(latest.posts || []);
          setGalleryPosts(featured.posts || []);
          setState('ok');
        }
      })
      .catch(() => { if (active) setState('error'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (welcomeSlides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = window.setInterval(() => {
      setWelcomePhotoIndex((index) => (index + 1) % welcomeSlides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [welcomeSlides.length]);
  return (
    <>
      <Header language={language} onLanguageChange={changeLanguage} />
      <main>
        {/* HERO */}
        <section className="ap-hero">
          <div className="container position-relative">
            <div className="row align-items-stretch g-4">
              <div className="col-lg-5">
                <div className="ap-hero-copy">
<p className="ap-eyebrow ap-eyebrow-light"><span className="ap-dot" /> {isEnglish ? "Rwandan association — since 2004" : "Association rwandaise — depuis 2004"}</p>
                  <h3>{isEnglish ? "Growing solidarity together" : "Ensemble, faisons grandir la solidarité."}</h3>
                                    <p className="lead ap-hero-lead">{isEnglish ? "APROJUMAP supports rural communities in Rwanda’s Southern Province through cooperation, social enterprise and inclusive development." : "APROJUMAP accompagne les communautés rurales de la Province du Sud du Rwanda par la coopération, l’entrepreneuriat solidaire et le développement inclusif."}</p>
                  <div className="ap-hero-contact">
                    <a href={`tel:${site.phoneLink}`}><Phone size={17} /> {site.phoneDisplay}</a>
                    <a href={`mailto:${site.email}`}><Mail size={17} /> {site.email}</a>
                  </div>
                  <div className="d-flex flex-wrap gap-3 mt-4">
                    <Link className="btn btn-accent btn-lg ap-hero-about-button" to="/about">{isEnglish ? "Who we are" : "Qui sommes-nous"} <ArrowUpRight size={18} /></Link>
                    <Link className="btn btn-glass btn-lg ap-hero-contact-button" to="/contact">{isEnglish ? "Talk to us" : "Contactez-nous"}</Link>
                  </div>
                </div>
              </div>
              <div className="col-lg-7">
                <div className="ap-hero-gallery" aria-label={isEnglish ? 'Photos of published APROJUMAP activities' : 'Photos des activités publiées par APROJUMAP'}>
                  {activeWelcomeSlide ? (
                    <Link key={activeWelcomeSlide.id} className="ap-hero-gallery-slide" to={`/activities/${activeWelcomeSlide.postId}`}>
                      <img
                        className="ap-hero-gallery-image"
                        src={activeWelcomeSlide.src}
                        alt={activeWelcomeSlide.alt}
                      />
                      <div className="ap-hero-gallery-caption">
                        <strong>{activeWelcomeSlide.title}</strong>
                        <p>{activeWelcomeSlide.caption}</p>
                      </div>
                    </Link>
                  ) : (
                    <div className="ap-hero-gallery-empty">
                      <strong>{state === 'loading' ? (isEnglish ? 'Loading activities…' : 'Chargement des activités…') : (isEnglish ? 'Activity photos will appear here' : 'Les photos des activités apparaîtront ici')}</strong>
                      <span>{isEnglish ? 'Publish an activity with a photo to feature it in this slideshow.' : 'Publiez une activité avec une photo pour l’ajouter à ce diaporama.'}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* WHO WE ARE (teaser) */}
        <section className="ap-section">
          <div className="container">
            <div className="row g-5 align-items-center">
              <div className="col-md-6">
                <SectionTitle eyebrow={isEnglish ? "Our identity" : "Notre identité"} title={isEnglish ? "An association committed to people" : "Une association engagée pour les peuples"} icon={Landmark} />
                <p>{isEnglish ? "The Association for the Promotion of Twinning and Friendship between Peoples (APROJUMAP) is a Rwandan non-governmental organization founded in December 2004. It received legal status under Ministerial Order No. 181/08.11 of 20 December 2011, published in Official Gazette No. 10 on 5 March 2012." : "L’Association pour la PROmotion des JUMelages et de l’Amitié entre les Peuples (APROJUMAP) est une organisation rwandaise non gouvernementale créée en décembre 2004. Elle jouit du statut légal par l’arrêté ministériel No 181/08.11 du 20/12/2011, publié au Journal officiel No 10 du 05/03/2012."}</p>
                <p>{isEnglish ? "Our headquarters are in Bigangara Village, Gatobotobo Cell, Mbazi Sector, Huye District, Southern Province, Rwanda." : "Son siège est situé au Rwanda, Province du Sud, District de Huye, Secteur Mbazi, Cellule Gatobotobo, Village Bigangara."}</p>
                <Link className="ap-link" to="/about">{isEnglish ? "Read our full presentation" : "Lire notre présentation complète"} <ArrowRight size={17} /></Link>
              </div>
              <div className="col-md-6">
                <div className="row g-3">
                  {[
                    [Landmark, isEnglish ? 'Rwandan organization' : 'Organisation rwandaise', isEnglish ? 'Non-governmental' : 'Non gouvernementale'],
                    [ShieldCheck, isEnglish ? 'Legal status' : 'Statut légal', isEnglish ? 'Officially recognized in 2011' : 'Reconnue officiellement en 2011'],
                    [MapPin, isEnglish ? 'Southern Province' : 'Province du Sud', isEnglish ? 'Huye District, Mbazi Sector' : 'District de Huye, Secteur Mbazi']
                  ].map(([Icon, title, text]) => (
                    <div className="col-4" key={title}>
                      <div className="ap-row-card ap-identity-card"><span className="ap-icon"><Icon size={22} /></span><div><b>{title}</b><small>{text}</small></div></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

                {/* MISSION & VISION */}
        <section className="ap-section ap-section-sand">
          <div className="container">
            <div className="row g-4">
              <div className="col-md-6">
                <article className="ap-purpose ap-purpose-dark h-100">
                  <span className="ap-icon ap-icon-orange"><Target size={24} /></span>
                  <p className="ap-eyebrow ap-eyebrow-light mt-3">{isEnglish ? "Our mission" : "Notre mission"}</p>
                  <h2>{isEnglish ? "Create opportunities and strengthen solidarity" : "Créer des opportunités et renforcer la solidarité"}</h2>
                  <ul>
                    <li>{isEnglish ? "Promote social, economic and cultural cooperation between communities." : "Promouvoir les échanges de coopération socio-économique et culturelle entre les communautés."}</li>
                    <li>{isEnglish ? "Develop individual and collective entrepreneurship to reduce rural poverty." : "Développer l’entrepreneuriat individuel et solidaire pour lutter contre la pauvreté en milieu rural."}</li>
                  </ul>
                </article>
              </div>
              <div className="col-md-6">
                <article className="ap-purpose h-100">
                  <span className="ap-icon"><Eye size={24} /></span>
                  <p className="ap-eyebrow mt-3">{isEnglish ? "Our vision" : "Notre vision"}</p>
                  <h2>{isEnglish ? "Well-being for everyone" : "Le bien-être de tous et de chacun"}</h2>
                  <p>{isEnglish ? "A society where everyone can thrive through the eradication of poverty, especially in rural Rwanda." : "Envisager une société garantissant le bien-être de tous et chacun par l’éradication de la pauvreté, notamment dans le milieu rural rwandais."}</p>
                </article>
              </div>
            </div>
          </div>
        </section>
{/* DOMAINS */}
        <section className="ap-section" id="domaines">
          <div className="container">
            <SectionTitle eyebrow={isEnglish ? "Our areas of work" : "Nos domaines d’intervention"} title={isEnglish ? "Practical action for lasting impact" : "Des actions concrètes pour un impact durable"} icon={Sprout} center>
              {isEnglish ? "Our work addresses the priority needs of rural communities." : "Nos interventions répondent aux besoins prioritaires des communautés rurales."}
            </SectionTitle>
            <div className="row g-4 mt-2">
              {interventionAreas.map(({ icon: Icon, title, text }, index) => (
                <div className="col-md-6 col-lg-4" key={title}>
                  <article className="ap-domain h-100">
                    <span className="ap-icon"><Icon size={23} /></span>
                    <h3 className="h5">{isEnglish ? interventionAreasEnglish[index].title : title}</h3>
                    <p>{isEnglish ? interventionAreasEnglish[index].text : text}</p>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* APPROACH */}
        <section className="ap-approach">
          <div className="container">
            <div className="row align-items-center g-4">
              <div className="col-md-auto"><span className="ap-approach-icon"><Mountain size={44} strokeWidth={1.4} /></span></div>
              <div className="col">
                <p className="ap-eyebrow ap-eyebrow-light">{isEnglish ? "Our strategic approach" : "Notre approche stratégique"}</p>
                <h2>{isEnglish ? "Organizing beneficiaries and strengthening cooperatives" : "Structurer les bénéficiaires, renforcer les coopératives"}</h2>
                <p className="mb-0">
                  Une approche holistique fondée sur la philosophie du mouvement ATD Quart Monde,
                  qui place les personnes les plus pauvres au cœur de l’action.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ORGANIZATIONAL STRUCTURE */}
        <section className="ap-section ap-section-sand" aria-label="APROJUMAP organizational structure">
          <div className="container">
            <article className="ap-structure-card">
              <img
                src="/aprojumap-district-partnership-tree.png"
                alt="APROJUMAP organizational structure: districts, sectors and international twinning partnerships"
                loading="lazy"
              />
            </article>
          </div>
        </section>
        {/* IMPACT */}
        <section className="ap-impact">
          <div className="container">
<SectionTitle eyebrow={isEnglish ? "Our 2024 impact" : "Nos chiffres clés de 2024"} title={isEnglish ? "Together, we make a difference" : "Ensemble, nous faisons la différence"} icon={BarChart3} light center />
            <div className="row g-4 mt-1">
              {[
                [MapPin, '4', isEnglish ? 'Districts reached' : 'Districts touchés', 'Kamonyi, Nyanza, Huye, Nyamagabe'],
                [Users, '12 000+', isEnglish ? 'People reached' : 'Personnes touchées', isEnglish ? 'including 59% women' : 'dont 59 % de femmes'],
                [HeartHandshake, '22', isEnglish ? 'Staff' : 'Employés', 'pour la mise en œuvre des activités'],
                [Globe2, '11', isEnglish ? 'Partners' : 'Partenaires', isEnglish ? 'technical and financial' : 'techniques et financiers']
              ].map(([Icon, value, label, note]) => (
                <div className="col-sm-6 col-lg-3" key={label}>
                  <div className="ap-impact-card"><Icon size={26} /><strong>{value}</strong><b>{label}</b><small>{note}</small></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LATEST ACTIVITIES */}
        <section className="ap-section">
          <div className="container">
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
              <SectionTitle eyebrow={isEnglish ? "Association news" : "La vie de l’association"} title={isEnglish ? "News and achievements" : "Actualités et réalisations"} icon={Newspaper} />
              <Link className="ap-link mb-4" to="/activities">{isEnglish ? "All activities" : "Toutes les activités"} <ArrowRight size={17} /></Link>
            </div>
            {state === 'loading' && <div className="ap-state"><span className="spinner-border spinner-border-sm" /> Chargement…</div>}
            {state === 'error' && <div className="ap-state">Les activités ne sont pas disponibles pour le moment.</div>}
            {state === 'ok' && !posts.length && <div className="ap-state">Aucune activité publiée pour l’instant. Revenez bientôt.</div>}
            {state === 'ok' && posts.length > 0 && (
              <div className="row g-4">{posts.slice(0, 3).map((p) => <div className="col-md-6 col-lg-4" key={p.id}><PostCard post={p} /></div>)}</div>
            )}
          </div>
        </section>

        {/* CONTACT BAND */}
        <section className="ap-cta">
          <div className="container">
            <div className="row align-items-center g-4">
              <div className="col-lg-9 col-xl-8">
                <h2>{isEnglish ? "Change is built together." : "Le changement se construit ensemble."}</h2>
                <p className="mb-0">Une question, un projet de partenariat ? Écrivez-nous ou appelez-nous.</p>
              </div>
              <div className="col-lg-5 d-flex flex-wrap gap-3 justify-content-lg-end">
                <a className="btn btn-accent btn-lg" href={`tel:${site.phoneLink}`}><Phone size={18} /> {site.phoneDisplay}</a>
                <Link className="btn btn-glass btn-lg ap-hero-contact-button" to="/contact"><Mail size={18} /> {isEnglish ? "Send a message" : "Écrire un message"}</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer language={language} />
    </>
  );
}





