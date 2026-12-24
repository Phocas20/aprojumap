import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, LockKeyhole } from 'lucide-react';
import Logo from './Logo';

const links = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/about', label: 'Qui sommes-nous' },
  { to: '/activities', label: 'Nos activités' },
  { to: '/contact', label: 'Contact' }
];

export default function Header({ language = 'fr', onLanguageChange }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="sticky-top ap-header">
      <nav className="navbar navbar-expand-lg">
        <div className="container">
          <Logo />
          <button className="navbar-toggler ap-toggler" type="button" onClick={() => setOpen(!open)}
            aria-label="Ouvrir ou fermer le menu" aria-expanded={open} aria-controls="primary-navigation">
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div id="primary-navigation" className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
              {links.map((l) => (
                <li className="nav-item" key={l.to}>
                  <NavLink className="nav-link" to={l.to} end={l.end} onClick={close}>{language === "en" ? ({ "/": "Home", "/about": "About us", "/activities": "Activities", "/contact": "Contact" }[l.to]) : l.label}</NavLink>
                </li>
              ))}
              {onLanguageChange && (
                <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                  <label className="visually-hidden" htmlFor="header-language">Choose language</label>
                  <select id="header-language" className="form-select form-select-sm ap-header-language" value={language} onChange={onLanguageChange} aria-label={language === "en" ? "Choose language" : "Choisir la langue"}>
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                  </select>
                </li>
              )}
              <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                <Link className="btn btn-outline-ap btn-sm ap-admin-entry" to="/admin/login" onClick={close}>
                  <LockKeyhole size={15} /> {language === "en" ? "Admin area" : "Espace admin"}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}


