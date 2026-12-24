import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendMail, smtpConfigured } from '../utils/mailer.js';

const router = Router();
const clean = (value, max) => String(value || '').trim().slice(0, max);
const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// Public: visitors send a message from the Contact page.
router.post('/', asyncHandler(async (req, res) => {
  const name = clean(req.body.name, 120);
  const email = clean(req.body.email, 190).toLowerCase();
  const phone = clean(req.body.phone, 40);
  const subject = clean(req.body.subject, 180);
  const message = clean(req.body.message, 5000);
  if (!name || !subject || !message) return res.status(400).json({ message: 'Name, subject and message are required.' });
  if (!emailOk(email)) return res.status(400).json({ message: 'Enter a valid e-mail address.' });

  await pool.execute(
    'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
    [name, email, phone || null, subject, message]
  );

  // Optional copy to the association mailbox when SMTP is configured.
  if (smtpConfigured() && process.env.CONTACT_RECEIVER) {
    sendMail({
      to: process.env.CONTACT_RECEIVER,
      subject: `[Website] ${subject}`,
      text: `From: ${name} <${email}>\nPhone: ${phone || '-'}\n\n${message}`
    }).catch((e) => console.error('Contact notification failed:', e.message));
  }
  res.status(201).json({ message: 'Thank you. Your message has been received and we will reply soon.' });
}));

router.get('/admin/all', requireAdmin, asyncHandler(async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT id, name, email, phone, subject, message, is_read AS isRead, created_at AS createdAt
     FROM contact_messages ORDER BY created_at DESC LIMIT 500`
  );
  res.json({ messages: rows.map((r) => ({ ...r, isRead: Boolean(r.isRead) })) });
}));

router.patch('/:id/read', requireAdmin, asyncHandler(async (req, res) => {
  const [result] = await pool.execute('UPDATE contact_messages SET is_read = 1 WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Message not found.' });
  res.json({ message: 'Marked as read.' });
}));

router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const [result] = await pool.execute('DELETE FROM contact_messages WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Message not found.' });
  res.json({ message: 'Message deleted.' });
}));

export default router;
