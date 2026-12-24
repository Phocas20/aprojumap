import React, { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import PageHero from '../components/PageHero';
import PostCard from '../components/PostCard';
import { api } from '../api/client';

const PAGE_SIZE = 12;
const categories = [
  ['All', 'Tout'], ['Community', 'Communauté'], ['Education', 'Éducation'],
  ['Health', 'Santé'], ['Environment', 'Environnement'], ['Humanitarian', 'Humanitaire']
];

export default function Activities() {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [state, setState] = useState('loading');
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [moreError, setMoreError] = useState('');
  const requestVersion = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    const requestVersionForFilter = ++requestVersion.current;
    setState('loading');
    setLoadingMore(false);
    setPosts([]);
    setHasMore(false);
    setMoreError('');
    const query = `category=${encodeURIComponent(category)}&search=${encodeURIComponent(debouncedSearch)}&limit=${PAGE_SIZE}&offset=0`;
    api(`/posts?${query}`)
      .then((data) => {
        if (active && requestVersionForFilter === requestVersion.current) {
          const results = data.posts || [];
          setPosts(results);
          setHasMore(Boolean(data.hasMore));
          setState('ok');
        }
      })
      .catch(() => { if (active) setState('error'); });
    return () => { active = false; };
  }, [category, debouncedSearch]);

  async function loadMore() {
    if (loadingMore || !hasMore) return;
    const version = requestVersion.current;
    setLoadingMore(true);
    setMoreError('');
    const query = `category=${encodeURIComponent(category)}&search=${encodeURIComponent(debouncedSearch)}&limit=${PAGE_SIZE}&offset=${posts.length}`;
    try {
      const data = await api(`/posts?${query}`);
      if (version === requestVersion.current) {
        const nextPosts = data.posts || [];
        setPosts((current) => [...current, ...nextPosts]);
        setHasMore(Boolean(data.hasMore));
      }
    } catch (error) {
      if (version === requestVersion.current) setMoreError(error.message);
    } finally {
      if (version === requestVersion.current) setLoadingMore(false);
    }
  }

  return (
    <>
      <Header />
      <main>
        <PageHero eyebrow="La vie de l’association" title="Nos activités et réalisations">
          Découvrez ce que fait APROJUMAP sur le terrain avec les communautés de la Province du Sud.
        </PageHero>
        <section className="ap-section">
          <div className="container">
            <div className="row g-3 align-items-center mb-4">
              <div className="col-lg-8">
                <div className="d-flex flex-wrap gap-2">
                  {categories.map(([value, label]) => (
                    <button key={value} type="button" className={`ap-pill ${category === value ? 'active' : ''}`} onClick={() => setCategory(value)}>{label}</button>
                  ))}
                </div>
              </div>
              <div className="col-lg-4">
                <div className="input-group ap-search">
                  <span className="input-group-text"><Search size={17} /></span>
                  <input className="form-control" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher une activité" aria-label="Rechercher une activité" />
                </div>
              </div>
            </div>
            {state === 'loading' && (
              <div className="row g-4" role="status" aria-label="Chargement des activités">
                {Array.from({ length: 6 }, (_, index) => (
                  <div className="col-md-6 col-lg-4" key={index} aria-hidden="true">
                    <article className="ap-activity-skeleton">
                      <div className="ap-skeleton-block ap-skeleton-image" />
                      <div className="ap-skeleton-copy">
                        <div className="ap-skeleton-block ap-skeleton-meta" />
                        <div className="ap-skeleton-block ap-skeleton-title" />
                        <div className="ap-skeleton-block ap-skeleton-line" />
                        <div className="ap-skeleton-block ap-skeleton-line ap-skeleton-line-short" />
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            )}
            {state === 'error' && <div className="ap-state">Les activités ne sont pas disponibles pour le moment. Réessayez dans quelques instants.</div>}
            {state === 'ok' && !posts.length && <div className="ap-state">Aucune activité ne correspond à votre recherche.</div>}
            {state === 'ok' && posts.length > 0 && (
              <>
                <div className="row g-4">{posts.map((post) => <div className="col-md-6 col-lg-4" key={post.id}><PostCard post={post} /></div>)}</div>
                {moreError && <div className="alert alert-danger mt-4" role="alert">{moreError}</div>}
                {hasMore && <div className="text-center mt-4"><button className="btn btn-outline-ap" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Chargement…' : 'Afficher plus d’activités'}</button></div>}
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}



