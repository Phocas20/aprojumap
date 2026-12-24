import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Logo from './Logo';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="ap-auth">
      <aside className="ap-auth-side">
        <Link to="/" className="ap-auth-back"><ArrowLeft size={16} /> Retour au site</Link>
        <div>
          <img className="ap-auth-emblem" src="/logo.jpg" alt="Logo APROJUMAP" />
          <p className="ap-eyebrow ap-eyebrow-light mt-4">APROJUMAP · Administration</p>
          <h1>Chaque histoire commence par vous.</h1>
          <p>Gérez les activités et les messages partagés avec la communauté.</p>
        </div>
        <small>Amour pour les peuples du monde</small>
      </aside>
      <main className="ap-auth-main">
        <div className="ap-auth-box">
          <div className="mb-4 d-lg-none"><Logo /></div>
          <h2>{title}</h2>
          <p className="text-muted mb-4">{subtitle}</p>
          {children}
          {footer && <p className="ap-auth-foot">{footer}</p>}
        </div>
      </main>
    </div>
  );
}
