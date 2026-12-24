import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck, Send } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { api } from '../api/client';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(''); setDone('');
    try {
      const data = await api('/auth/forgot-password', { method: 'POST', body: { email } });
      setDone(data.message);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title="Reset your password" subtitle="Enter the administrator e-mail. We will send you a link to choose a new password."
      footer={<Link className="ap-link" to="/admin/login">Back to sign in</Link>}>
      {done ? (
        <div className="alert alert-success d-flex gap-2"><MailCheck size={20} className="flex-shrink-0 mt-1" />{done}</div>
      ) : (
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="fp-email">Email address</label>
            <input id="fp-email" type="email" className="form-control" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@aprojumap.org" required />
          </div>
          {error && <div className="alert alert-danger">{error}</div>}
          <button className="btn btn-ap btn-lg w-100" disabled={busy}><Send size={17} /> {busy ? 'Sending…' : 'Send reset link'}</button>
        </form>
      )}
    </AuthLayout>
  );
}
