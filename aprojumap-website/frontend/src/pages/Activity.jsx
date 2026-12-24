import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, MapPin, User } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { api, imageSrc } from '../api/client';

export default function Activity() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setPost(null); setError('');
    api(`/posts/${id}`).then((d) => setPost(d.post)).catch((e) => setError(e.message));
  }, [id]);

  return (
    <>
      <Header />
      <main className="ap-section ap-detail">
        <div className="container">
          <Link className="ap-link mb-4 d-inline-flex" to="/activities"><ArrowLeft size={16} /> Retour aux activités</Link>
          {error && <div className="ap-state"><h2 className="h4">Article introuvable</h2><p className="mb-0">{error}</p></div>}
          {!error && !post && <div className="ap-state"><span className="spinner-border spinner-border-sm" /> Chargement…</div>}
          {post && (
            <div className="row justify-content-center">
              <div className="col-lg-9 col-xl-8">
                <span className="ap-tag ap-tag-static">{post.category}</span>
                <h1 className="ap-detail-title">{post.title}</h1>
                <p className="lead text-muted">{post.excerpt}</p>
                <div className="ap-meta ap-meta-lg mb-4">
                  <span><CalendarDays size={16} />{new Date(post.eventDate || post.createdAt).toLocaleDateString('fr-FR')}</span>
                  {post.location && <span><MapPin size={16} />{post.location}</span>}
                  <span><User size={16} />{post.author}</span>
                </div>
                {post.images?.length > 0 && (
                  <div className="row g-3 mb-4">
                    {post.images.map((im, i) => (
                      <div className={post.images.length === 1 || i === 0 ? 'col-12' : 'col-6'} key={im.id}>
                        <img className="ap-gallery-img" src={imageSrc(im.url)} alt={post.title} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
                      </div>
                    ))}
                  </div>
                )}
                <article className="ap-prose">
                  {post.content.split('\n').map((line, i) => (line.trim() ? <p key={i}>{line}</p> : null))}
                </article>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

