import { Router } from 'express';
import { pool } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', asyncHandler(async (_req, res) => {
  const [rows] = await pool.execute(
    'SELECT email, phone_display AS phoneDisplay, phone_link AS phoneLink, address, theme FROM site_settings WHERE id = 1'
  );
  const settings = rows[0];
  if (!settings) return res.status(503).json({ message: 'Website settings are not available.' });
  res.json({
    settings: {
      ...settings,
      address: String(settings.address || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
    }
  });
}));

router.put('/', requireAdmin, asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const phoneDisplay = String(req.body.phoneDisplay || '').trim();
  const phoneLink = String(req.body.phoneLink || '').replace(/[^+\d]/g, '');
  const address = String(req.body.address || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean).join('\n');
  const theme = String(req.body.theme || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) {
    return res.status(400).json({ message: 'Enter a valid contact e-mail address.' });
  }
  if (!phoneDisplay || phoneDisplay.length > 40 || !/^\+?\d{7,15}$/.test(phoneLink)) {
    return res.status(400).json({ message: 'Enter a phone number and a valid international phone link.' });
  }
  if (!address || address.length > 1000) {
    return res.status(400).json({ message: 'Enter the organization address (up to 1,000 characters).' });
  }

  if (!['light', 'dark', 'ocean'].includes(theme)) {
    return res.status(400).json({ message: 'Choose Light, Dark, or Ocean for the website theme.' });
  }
  await pool.execute(
    `UPDATE site_settings SET email = ?, phone_display = ?, phone_link = ?, address = ?, theme = ? WHERE id = 1`,
    [email, phoneDisplay, phoneLink, address, theme]
  );
  res.json({ message: 'Website settings saved successfully.' });
}));

export default router;


