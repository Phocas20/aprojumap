import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { hashToken, newResetToken, passwordProblem } from '../utils/password.js';
import { sendMail, smtpConfigured } from '../utils/mailer.js';

const router = Router();
const RESET_MINUTES = 30;

router.post('/login', asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) return res.status(400).json({ message: 'Enter your email and password.' });

  const [rows] = await pool.execute('SELECT id, name, email, password_hash, role FROM admins WHERE email = ?', [email]);
  const admin = rows[0];
  if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
    return res.status(401).json({ message: 'Incorrect email or password.' });
  }

  const token = jwt.sign(
    { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
  res.json({ token, admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } });
}));

router.get('/me', requireAdmin, (req, res) => res.json({ admin: req.admin }));

// Step 1 of a forgotten password: store a one-time token (hashed) in MySQL and e-mail the link.
// The answer is always the same so the form cannot be used to discover admin e-mails.
router.post('/forgot-password', asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const generic = { message: 'If this e-mail belongs to an administrator, a reset link has been sent. It is valid for 30 minutes.' };
  if (!email) return res.status(400).json({ message: 'Enter your administrator e-mail address.' });
  if (!smtpConfigured()) {
    return res.status(503).json({ message: 'Password reset e-mail is not configured yet. Please contact the site administrator.' });
  }

  const [rows] = await pool.execute('SELECT id, name, email FROM admins WHERE email = ?', [email]);
  const admin = rows[0];
  if (!admin) return res.json(generic);

  // Only the newest link stays valid.
  await pool.execute('UPDATE password_resets SET used_at = NOW() WHERE admin_id = ? AND used_at IS NULL', [admin.id]);
  const token = newResetToken();
  await pool.execute(
    'INSERT INTO password_resets (admin_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))',
    [admin.id, hashToken(token), RESET_MINUTES]
  );

  const origin = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',')[0].trim();
  const link = `${origin}/admin/reset-password?token=${token}`;
  try {
    await sendMail({
      to: admin.email,
      subject: 'APROJUMAP – Reset your administrator password',
      text: `Hello ${admin.name},\n\nUse the link below to choose a new password (valid for ${RESET_MINUTES} minutes):\n\n${link}\n\nIf you did not request this, ignore this message: your password stays unchanged.\n\nAPROJUMAP`,
      html: `<p>Hello ${admin.name},</p><p>Use the button below to choose a new password. The link is valid for ${RESET_MINUTES} minutes.</p><p><a href="${link}" style="background:#203b2b;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;display:inline-block">Choose a new password</a></p><p style="color:#666;font-size:13px">If you did not request this, ignore this message: your password stays unchanged.</p>`
    });
  } catch (error) {
    await pool.execute('UPDATE password_resets SET used_at = NOW() WHERE token_hash = ? AND used_at IS NULL', [hashToken(token)]);
    console.error('Reset e-mail could not be sent:', error.message);
    return res.status(503).json({ message: 'We could not send the reset e-mail. Please try again later or contact the site administrator.' });
  }
  res.json(generic);
}));

// Step 2: check the token against the database and save the new password hash.
router.post('/reset-password', asyncHandler(async (req, res) => {
  const token = String(req.body.token || '');
  const password = String(req.body.password || '');
  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ message: problem });
  if (!token) return res.status(400).json({ message: 'The reset link is incomplete. Request a new one.' });

  const [rows] = await pool.execute(
    'SELECT id, admin_id FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW()',
    [hashToken(token)]
  );
  const reset = rows[0];
  if (!reset) return res.status(400).json({ message: 'This reset link is invalid or has expired. Request a new one.' });

  const hash = await bcrypt.hash(password, 12);
  await pool.execute('UPDATE admins SET password_hash = ? WHERE id = ?', [hash, reset.admin_id]);
  await pool.execute('UPDATE password_resets SET used_at = NOW() WHERE admin_id = ? AND used_at IS NULL', [reset.admin_id]);
  res.json({ message: 'Your password has been updated. You can now sign in.' });
}));

// Change the password while signed in.
router.post('/change-password', requireAdmin, asyncHandler(async (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newPassword = String(req.body.newPassword || '');
  const problem = passwordProblem(newPassword);
  if (problem) return res.status(400).json({ message: problem });

  const [rows] = await pool.execute('SELECT password_hash FROM admins WHERE id = ?', [req.admin.id]);
  if (!rows[0] || !(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
    return res.status(400).json({ message: 'Your current password is incorrect.' });
  }
  if (currentPassword === newPassword) {
    return res.status(400).json({ message: 'Choose a password different from the current one.' });
  }
  await pool.execute('UPDATE admins SET password_hash = ? WHERE id = ?', [await bcrypt.hash(newPassword, 12), req.admin.id]);
  res.json({ message: 'Password changed successfully.' });
}));

export default router;


