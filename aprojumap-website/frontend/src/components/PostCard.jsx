import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { imageSrc } from '../api/client';

export default function PostCard({ post }) {
  const cover = post.images?.[0]?.url;
  const date = new Date(post.eventDate || post.createdAt).toLocaleDateString('fr-FR');
  return (
    <article className="card ap-post h-100">
      <Link to={`/activities/${post.id}`} className="ap-post-image">
        {cover
          ? <img src={imageSrc(cover)} alt={post.title} loading="lazy" decoding="async" />
          : <div className="ap-post-placeholder"><b>APROJUMAP</b><span>Amour pour les peuples du monde</span></div>}
        <span className="ap-tag">{post.category}</span>
      </Link>
      <div className="card-body d-flex flex-column">
        <div className="ap-meta mb-2">
          <span><CalendarDays size={14} />{date}</span>
          {post.location && <span><MapPin size={14} />{post.location}</span>}
        </div>
        <h3 className="h5"><Link to={`/activities/${post.id}`}>{post.title}</Link></h3>
        <p className="text-muted flex-grow-1">{post.excerpt}</p>
        <Link className="ap-link" to={`/activities/${post.id}`}>Lire l’article <ArrowUpRight size={16} /></Link>
      </div>
    </article>
  );
}

