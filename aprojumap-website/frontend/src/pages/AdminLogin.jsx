import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LockKeyhole } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { api } from '../api/client';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } });
      localStorage.setItem('aprojumap_admin_token', data.token);
      navigate('/admin/dashboard');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage APROJUMAP publications and messages."
      footer="Administrator access only. Public visitors can browse without signing in.">
      <form onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">Email address</label>
          <input id="email" type="email" className="form-control" autoComplete="username" value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="admin@aprojumap.org" required />
        </div>
        <div className="mb-2">
          <label className="form-label" htmlFor="password">Password</label>
          <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password" placeholder="Enter your password" />
        </div>
        <div className="text-end mb-3"><Link className="ap-link small" to="/admin/forgot-password">Forgot your password?</Link></div>
        {error && <div className="alert alert-danger">{error}</div>}
        <button className="btn btn-ap btn-lg w-100" disabled={busy}>
          <LockKeyhole size={17} /> {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  );
}
