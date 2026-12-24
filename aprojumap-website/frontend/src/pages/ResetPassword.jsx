import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { api } from '../api/client';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault(); setError('');
    if (password !== confirm) return setError('The two passwords do not match.');
    setBusy(true);
    try {
      const data = await api('/auth/reset-password', { method: 'POST', body: { token, password } });
      setDone(data.message);
      setTimeout(() => navigate('/admin/login'), 2500);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <AuthLayout title="Choose a new password" subtitle="Use at least 8 characters, with a letter and a number."
      footer={<Link className="ap-link" to="/admin/login">Back to sign in</Link>}>
      {!token ? (
        <div className="alert alert-warning">This link is incomplete. <Link to="/admin/forgot-password">Request a new reset link.</Link></div>
      ) : done ? (
        <div className="alert alert-success">{done} Redirecting to sign in…</div>
      ) : (
        <form onSubmit={submit}>
          <div className="mb-3">
            <label className="form-label" htmlFor="np">New password</label>
            <PasswordInput id="np" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="cp">Confirm new password</label>
            <PasswordInput id="cp" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" minLength={8} />
          </div>
          {error && <div className="alert alert-danger">{error} {error.includes('expired') && <Link to="/admin/forgot-password">Request a new link.</Link>}</div>}
          <button className="btn btn-ap btn-lg w-100" disabled={busy}><KeyRound size={17} /> {busy ? 'Saving…' : 'Save new password'}</button>
        </form>
      )}
    </AuthLayout>
  );
}
