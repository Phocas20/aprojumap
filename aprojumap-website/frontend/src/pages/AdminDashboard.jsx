import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, LogOut, FileText, Eye, Pencil, Trash2, UploadCloud, Image as ImageIcon,
  Inbox, Settings as SettingsIcon, MailOpen, Mail, Phone, Sun, Moon, Waves
} from 'lucide-react';
import Logo from '../components/Logo';
import PasswordInput from '../components/PasswordInput';
import { api, imageSrc } from '../api/client';
import { useSiteSettings } from '../SiteSettingsContext';

const blank = { title: '', excerpt: '', content: '', category: 'Community', location: '', eventDate: '', status: 'published' };
const fmt = (d) => new Date(d).toLocaleDateString('en-GB');
const fmtTime = (d) => new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
const getGreeting = () => {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Kigali', hour: '2-digit', hourCycle: 'h23' }).format(new Date()));
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

export default function AdminDashboard() {
  const { site, refreshSiteSettings } = useSiteSettings();
  const [settingsForm, setSettingsForm] = useState(() => ({ email: site.email, phoneDisplay: site.phoneDisplay, phoneLink: site.phoneLink, address: site.address.join('\n'), theme: site.theme || 'ocean' }));
  const [settingsMessage, setSettingsMessage] = useState({ type: '', text: '' });
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [admin, setAdmin] = useState(null);
  const [tab, setTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [messages, setMessages] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [files, setFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [openMessage, setOpenMessage] = useState(null);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  const signOut = () => { localStorage.removeItem('aprojumap_admin_token'); navigate('/admin/login'); };

  async function load() {
    try {
      const [me, p, m] = await Promise.all([api('/auth/me'), api('/posts/admin/all'), api('/contact/admin/all')]);
      setAdmin(me.admin); setPosts(p.posts || []); setMessages(m.messages || []);
    } catch { signOut(); }
  }
  useEffect(() => { load(); }, []);
  useEffect(() => { setSettingsForm({ email: site.email, phoneDisplay: site.phoneDisplay, phoneLink: site.phoneLink, address: site.address.join('\n'), theme: site.theme || 'ocean' }); }, [site]);

  useEffect(() => () => filePreviews.forEach(({ url }) => URL.revokeObjectURL(url)), [filePreviews]);

  const selectFiles = (fileList) => {
    const selected = Array.from(fileList || []);
    setFiles(selected);
    setFilePreviews(selected.map((file) => ({ name: file.name, url: URL.createObjectURL(file) })));
  };

  const openNew = () => { setEditing(null); setForm(blank); setFiles([]); setFilePreviews([]); setError(''); setFormOpen(true); };
  function openEdit(post) {
    setEditing(post.id);
    setForm({
      title: post.title, excerpt: post.excerpt, content: post.content, category: post.category,
      location: post.location || '', eventDate: post.eventDate ? String(post.eventDate).slice(0, 10) : '', status: post.status
    });
    setFiles([]); setFilePreviews([]); setError(''); setFormOpen(true);
  }

  async function save(e) {
    e.preventDefault(); setBusy(true); setError('');
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    files.forEach((f) => body.append('images', f));
    try {
      const result = await api(editing ? `/posts/${editing}` : '/posts', { method: editing ? 'PUT' : 'POST', body });
      if (editing && files.length && !result.photosReplaced) {
        throw new Error('The server did not confirm the photo replacement. Your existing photos were kept.');
      }
      setFormOpen(false);
      setNotice(editing && files.length
        ? `${files.length} photo(s) updated; previous photos removed.`
        : editing ? 'Publication updated.' : 'Publication created.');
      setFiles([]); setFilePreviews([]);
      await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function removePost(post) {
    if (!window.confirm(`Delete "${post.title}" permanently? This also removes its uploaded images.`)) return;
    try { await api(`/posts/${post.id}`, { method: 'DELETE' }); setNotice('Publication deleted.'); await load(); }
    catch (err) { setNotice(err.message); }
  }

  async function showMessage(msg) {
    setOpenMessage(msg);
    if (!msg.isRead) {
      try {
        await api(`/contact/${msg.id}/read`, { method: 'PATCH' });
        setMessages((list) => list.map((m) => (m.id === msg.id ? { ...m, isRead: true } : m)));
      } catch { /* ignore */ }
    }
  }

  async function removeMessage(msg) {
    if (!window.confirm(`Delete the message from ${msg.name}?`)) return;
    try {
      await api(`/contact/${msg.id}`, { method: 'DELETE' });
      setOpenMessage(null); setNotice('Message deleted.'); await load();
    } catch (err) { setNotice(err.message); }
  }

  async function changePassword(e) {
    e.preventDefault(); setPwMsg({ type: '', text: '' });
    if (pw.newPassword !== pw.confirm) return setPwMsg({ type: 'danger', text: 'The two new passwords do not match.' });
    setBusy(true);
    try {
      const data = await api('/auth/change-password', { method: 'POST', body: { currentPassword: pw.currentPassword, newPassword: pw.newPassword } });
      setPwMsg({ type: 'success', text: data.message });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) { setPwMsg({ type: 'danger', text: err.message }); }
    finally { setBusy(false); }
  }

  async function saveSiteSettings(e) {
    e.preventDefault();
    setSettingsMessage({ type: '', text: '' });
    setSettingsBusy(true);
    try {
      const result = await api('/settings', { method: 'PUT', body: settingsForm });
      await refreshSiteSettings();
      setSettingsMessage({ type: 'success', text: result.message });
    } catch (err) {
      setSettingsMessage({ type: 'danger', text: err.message });
    } finally {
      setSettingsBusy(false);
    }
  }
  const editingPost = posts.find((post) => String(post.id) === String(editing));
  const published = posts.filter((p) => p.status === 'published').length;
  const unread = messages.filter((m) => !m.isRead).length;
  const tabs = [
    ['posts', 'Publications', FileText, posts.length],
    ['messages', 'Messages', Inbox, unread],
    ['settings', 'Settings', SettingsIcon, 0]
  ];

  return (
    <div className="ap-admin">
      <aside className="ap-admin-side">
        <Logo light />
        <nav className="ap-admin-nav">
          {tabs.map(([key, label, Icon, count]) => (
            <button key={key} className={tab === key ? 'active' : ''} onClick={() => { setTab(key); setNotice(''); }}>
              <Icon size={18} /> {label}
              {key === 'messages' && count > 0 && <span className="badge rounded-pill text-bg-warning ms-auto">{count}</span>}
            </button>
          ))}
          <a href="/" target="_blank" rel="noreferrer"><Eye size={18} /> View website</a>
        </nav>
        <div className="ap-admin-user">
          <span className="ap-avatar">{admin?.name?.slice(0, 1) || 'A'}</span>
          <span><b>{admin?.name || 'Administrator'}</b><small>{admin?.email}</small></span>
          <button onClick={signOut} title="Sign out" aria-label="Sign out"><LogOut size={18} /></button>
        </div>
      </aside>

      <main className="ap-admin-main">
        <header className="mb-4">
          <p className="ap-eyebrow mb-1">APROJUMAP · Workspace</p>
          <h1 className="h2">{getGreeting()}, {admin?.name?.split(' ')[0] || 'Admin'}.</h1>
        </header>

        {notice && <div className="alert alert-success alert-dismissible">{notice}<button type="button" className="btn-close" onClick={() => setNotice('')} aria-label="Close" /></div>}

        {tab === 'posts' && (
          <>
            <div className="row g-3 mb-4">
              {[['Total publications', posts.length], ['Published', published], ['Drafts', posts.length - published]].map(([label, value]) => (
                <div className="col-sm-4" key={label}><div className="ap-stat"><span>{label}</span><strong>{value}</strong></div></div>
              ))}
            </div>
            <div className="ap-panel">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                <div><h2 className="h5 mb-0">Activity publications</h2><small className="text-muted">Only administrators can create, edit, or remove publications.</small></div>
                <button className="btn btn-ap" onClick={openNew}><Plus size={18} /> New publication</button>
              </div>
              {posts.length ? (
                <div className="ap-admin-publication-grid">
                  {posts.map((post) => (
                    <article className="ap-admin-publication-card" key={post.id}>
                      <div className="ap-admin-publication-cover">
                        {post.images?.[0]
                          ? <img src={imageSrc(post.images[0].url)} alt={post.title} loading="lazy" decoding="async" />
                          : <div className="ap-admin-publication-placeholder"><ImageIcon size={34} /><span>No activity photo</span></div>}
                        <span className={`ap-admin-publication-status ${post.status === 'published' ? 'is-published' : 'is-draft'}`}>
                          {post.status === 'published' ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <div className="ap-admin-publication-content">
                        <div className="ap-admin-publication-meta">
                          <span>{post.category}</span>
                          <time dateTime={post.eventDate || post.createdAt}>{fmt(post.eventDate || post.createdAt)}</time>
                        </div>
                        <h3>{post.title}</h3>
                        <p>{post.excerpt}</p>
                        <div className="ap-admin-publication-actions">
                          <button className="btn btn-sm btn-outline-secondary" onClick={() => openEdit(post)} aria-label={`Edit ${post.title}`} title="Edit activity">
                            <Pencil size={15} /> Edit
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => removePost(post)} aria-label={`Delete ${post.title}`} title="Delete activity">
                            <Trash2 size={15} /> Delete
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="ap-admin-publications-empty">
                  <ImageIcon size={28} />
                  <p className="mb-0">No publications yet. Create your first activity story.</p>
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'messages' && (
          <div className="ap-panel">
            <h2 className="h5">Contact messages</h2>
            <p className="text-muted">Messages sent from the public Contact page.</p>
            <div className="list-group ap-messages">
              {messages.map((m) => (
                <button key={m.id} className={`list-group-item list-group-item-action ${m.isRead ? '' : 'unread'}`} onClick={() => showMessage(m)}>
                  <span className="ap-msg-icon">{m.isRead ? <MailOpen size={18} /> : <Mail size={18} />}</span>
                  <span className="flex-grow-1 text-start">
                    <b className="d-block">{m.subject}</b>
                    <small className="text-muted">{m.name} · {m.email}</small>
                  </span>
                  <small className="text-muted">{fmt(m.createdAt)}</small>
                </button>
              ))}
              {!messages.length && <div className="text-center text-muted py-5">No messages yet.</div>}
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <div className="row g-4">
            <div className="col-xl-7">
              <section className="ap-panel h-100">
                <h2 className="h5">Website contact details</h2>
                <p className="text-muted">These details appear across the public website, including the contact page and footer.</p>
                <form onSubmit={saveSiteSettings}>
                  <div className="mb-3"><label className="form-label" htmlFor="settings-email">Public e-mail</label>
                    <input id="settings-email" type="email" className="form-control" maxLength={190} value={settingsForm.email} onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })} required /></div>
                  <div className="row g-3">
                    <div className="col-md-6"><label className="form-label" htmlFor="settings-phone-display">Phone shown to visitors</label>
                      <input id="settings-phone-display" className="form-control" maxLength={40} value={settingsForm.phoneDisplay} onChange={(e) => setSettingsForm({ ...settingsForm, phoneDisplay: e.target.value })} required /></div>
                    <div className="col-md-6"><label className="form-label" htmlFor="settings-phone-link">International phone link</label>
                      <input id="settings-phone-link" className="form-control" placeholder="+250788301429" value={settingsForm.phoneLink} onChange={(e) => setSettingsForm({ ...settingsForm, phoneLink: e.target.value })} required /></div>
                  </div>
                  <fieldset className="mb-3">
                    <legend className="form-label">Website theme</legend>
                    <div className="ap-theme-options">
                      {[
                        ['light', 'Light', 'Bright and clean', Sun],
                        ['dark', 'Dark', 'Black and easy on the eyes', Moon],
                        ['ocean', 'Ocean', 'APROJUMAP blue and green', Waves]
                      ].map(([value, label, description, Icon]) => (
                        <label key={value} className={`ap-theme-choice ${settingsForm.theme === value ? 'selected' : ''}`}>
                          <input type="radio" name="site-theme" value={value} checked={settingsForm.theme === value}
                            onChange={() => setSettingsForm({ ...settingsForm, theme: value })} />
                          <Icon size={20} aria-hidden="true" />
                          <span><b>{label}</b><small>{description}</small></span>
                        </label>
                      ))}
                    </div>
                  </fieldset>                  <div className="mt-3 mb-3"><label className="form-label" htmlFor="settings-address">Office address</label>
                    <textarea id="settings-address" className="form-control" rows={3} maxLength={1000} value={settingsForm.address} onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })} required />
                    <small className="text-muted">Use a new line for each address line.</small></div>
                  {settingsMessage.text && <div className={`alert alert-${settingsMessage.type}`} role="status">{settingsMessage.text}</div>}
                  <button className="btn btn-ap" disabled={settingsBusy}>{settingsBusy ? 'Saving…' : 'Save website settings'}</button>
                </form>
              </section>
            </div>
            <div className="col-xl-5">
              <section className="ap-panel h-100">
                <h2 className="h5">Administrator security</h2>
                <p className="text-muted">Change the password used to sign in to this dashboard.</p>
                <form onSubmit={changePassword}>
                  <div className="mb-3"><label className="form-label" htmlFor="cur">Current password</label>
                    <PasswordInput id="cur" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" /></div>
                  <div className="mb-3"><label className="form-label" htmlFor="new">New password</label>
                    <PasswordInput id="new" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" minLength={8} /></div>
                  <div className="mb-3"><label className="form-label" htmlFor="conf">Confirm new password</label>
                    <PasswordInput id="conf" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} autoComplete="new-password" minLength={8} /></div>
                  {pwMsg.text && <div className={`alert alert-${pwMsg.type}`}>{pwMsg.text}</div>}
                  <button className="btn btn-ap" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button>
                </form>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Publication editor */}
      {formOpen && (
        <>
          <div className="modal-backdrop fade show" />
          <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true" onMouseDown={(e) => { if (e.target === e.currentTarget) setFormOpen(false); }}>
            <div className="modal-dialog modal-lg modal-dialog-scrollable">
              <form className="modal-content" onSubmit={save}>
                <div className="modal-header">
                  <h2 className="modal-title h5">{editing ? 'Edit publication' : 'Create a publication'}</h2>
                  <button type="button" className="btn-close" onClick={() => setFormOpen(false)} aria-label="Close" />
                </div>
                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-12"><label className="form-label">Title</label>
                      <input className="form-control" maxLength="220" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
                    <div className="col-12"><label className="form-label">Short summary</label>
                      <textarea className="form-control" rows="2" maxLength="500" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} required /></div>
                    <div className="col-12"><label className="form-label">Full story</label>
                      <textarea className="form-control" rows="7" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required /></div>
                    <div className="col-md-6"><label className="form-label">Category</label>
                      <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                        {['Community', 'Education', 'Health', 'Environment', 'Humanitarian', 'Events', 'Other'].map((c) => <option key={c}>{c}</option>)}
                      </select></div>
                    <div className="col-md-6"><label className="form-label">Activity date</label>
                      <input type="date" className="form-control" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} /></div>
                    <div className="col-md-6"><label className="form-label">Location (optional)</label>
                      <input className="form-control" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Mbazi, Huye" /></div>
                    <div className="col-md-6"><label className="form-label">Status</label>
                      <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                        <option value="published">Published — visible to public</option>
                        <option value="draft">Draft — admin only</option>
                      </select></div>
                    <div className="col-12">
                      <label className="form-label">Activity photos <small className="text-muted">Up to 8 images · JPG, PNG, WEBP, GIF · 5 MB each</small></label>
                      {files.length > 0 ? (
                        <div className="d-flex flex-wrap gap-2 mb-2" aria-label="Selected replacement photos">
                          {filePreviews.map((preview) => (
                            <figure key={preview.url} className="m-0 text-center">
                              <img src={preview.url} alt={preview.name}
                                style={{ width: 104, height: 76, objectFit: 'cover', borderRadius: 6 }} />
                              <figcaption className="small text-muted" style={{ maxWidth: 104, overflowWrap: 'anywhere' }}>{preview.name}</figcaption>
                            </figure>
                          ))}
                        </div>
                      ) : editingPost?.images?.length > 0 ? (
                        <div className="d-flex flex-wrap gap-2 mb-2" aria-label="Current activity photos">
                          {editingPost.images.map((image) => (
                            <img key={image.id} src={imageSrc(image.url)} alt={image.originalName || editingPost.title}
                              style={{ width: 88, height: 68, objectFit: 'cover', borderRadius: 6 }} />
                          ))}
                        </div>
                      ) : null}
                      {editing && <small className="d-block text-muted mb-2">Choose replacement photos to update the gallery. Leave empty to keep the current photos.</small>}
                      <label className="ap-upload">
                        <UploadCloud size={26} /><b>Choose photos from your device</b>
                        <input type="file" hidden accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={(e) => { setFiles(Array.from(e.target.files || [])); e.target.value = ''; }} />
                        {files.length > 0 && <strong>{files.length} replacement photo(s) selected</strong>}
                      </label>
                    </div>
                  </div>
                  {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setFormOpen(false)}>Cancel</button>
                  <button className="btn btn-ap" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Publish story'}</button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Message viewer */}
      {openMessage && (
        <>
          <div className="modal-backdrop fade show" />
          <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpenMessage(null); }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <div className="modal-header">
                  <h2 className="modal-title h5">{openMessage.subject}</h2>
                  <button type="button" className="btn-close" onClick={() => setOpenMessage(null)} aria-label="Close" />
                </div>
                <div className="modal-body">
                  <p className="mb-1"><b>{openMessage.name}</b></p>
                  <p className="mb-1"><Mail size={15} /> <a href={`mailto:${openMessage.email}`}>{openMessage.email}</a></p>
                  {openMessage.phone && <p className="mb-1"><Phone size={15} /> <a href={`tel:${openMessage.phone}`}>{openMessage.phone}</a></p>}
                  <p className="text-muted small">{fmtTime(openMessage.createdAt)}</p>
                  <hr />
                  <p style={{ whiteSpace: 'pre-wrap' }}>{openMessage.message}</p>
                </div>
                <div className="modal-footer">
                  <button className="btn btn-outline-danger me-auto" onClick={() => removeMessage(openMessage)}><Trash2 size={15} /> Delete</button>
                  <a className="btn btn-ap" href={`mailto:${openMessage.email}?subject=${encodeURIComponent(`Re: ${openMessage.subject}`)}`}>Reply by e-mail</a>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}







