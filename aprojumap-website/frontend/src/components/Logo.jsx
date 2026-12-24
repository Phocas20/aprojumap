import React from 'react';
import { Link } from 'react-router-dom';
import { site } from '../siteInfo';

export default function Logo({ light = false, compact = false }) {
  return (
    <Link className={`ap-brand ${light ? 'ap-brand-light' : ''}`} to="/" aria-label="APROJUMAP – accueil">
      <img src="/logo.jpg" alt="Logo APROJUMAP" />
      {!compact && <span><strong>{site.name}</strong><small>{site.slogan}</small></span>}
    </Link>
  );
}
