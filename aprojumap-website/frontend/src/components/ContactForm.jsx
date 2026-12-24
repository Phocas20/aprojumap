import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';

const blank = { name: '', email: '', phone: '', subject: '', message: '' };

export default function ContactForm() {
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(''); setDone('');
    try {
      const data = await api('/contact', { method: 'POST', body: form });
      setDone(data.message); setForm(blank);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="ap-form-card" noValidate={false}>
      <h2 className="h4 mb-1">Écrivez-nous</h2>
      <p className="text-muted mb-4">Nous répondons à chaque message dès que possible.</p>
      {done && <div className="alert alert-success d-flex gap-2 align-items-start"><CheckCircle2 size={20} className="flex-shrink-0 mt-1" />{done}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label" htmlFor="c-name">Nom complet</label>
          <input id="c-name" className="form-control" value={form.name} onChange={set('name')} maxLength={120} required />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="c-email">Adresse e-mail</label>
          <input id="c-email" type="email" className="form-control" value={form.email} onChange={set('email')} maxLength={190} required />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="c-phone">Téléphone <span className="text-muted fw-normal">(facultatif)</span></label>
          <input id="c-phone" type="tel" className="form-control" value={form.phone} onChange={set('phone')} maxLength={40} />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="c-subject">Sujet</label>
          <input id="c-subject" className="form-control" value={form.subject} onChange={set('subject')} maxLength={180} required />
        </div>
        <div className="col-12">
          <label className="form-label" htmlFor="c-message">Message</label>
          <textarea id="c-message" rows="5" className="form-control" value={form.message} onChange={set('message')} maxLength={5000} required />
        </div>
        <div className="col-12">
          <button className="btn btn-ap btn-lg" disabled={busy}>
            <Send size={18} /> {busy ? 'Envoi en cours…' : 'Envoyer le message'}
          </button>
        </div>
      </div>
    </form>
  );
}
