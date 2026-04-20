const express        = require('express');
const router         = express.Router();
const jwt            = require('jsonwebtoken');
const nodemailer     = require('nodemailer');
const store          = require('../lib/store');
const authMiddleware = require('../middleware/auth');

// POST /api/admin/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  const validUser = username.trim() === (process.env.ADMIN_USERNAME || 'admin');
  const validPass = password         === (process.env.ADMIN_PASSWORD || 'nayra@admin123');

  if (!validUser || !validPass) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { username: username.trim() },
    process.env.JWT_SECRET || 'fallback_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return res.json({ success: true, token, username: username.trim() });
});

// GET /api/admin/enquiries  (protected)
router.get('/enquiries', authMiddleware, (_req, res) => {
  try {
    return res.json({ success: true, enquiries: store.readAll() });
  } catch (err) {
    console.error('Fetch enquiries error:', err);
    return res.status(500).json({ error: 'Failed to fetch enquiries' });
  }
});

// DELETE /api/admin/enquiries/:id  (protected)
router.delete('/enquiries/:id', authMiddleware, (req, res) => {
  try {
    store.remove(req.params.id);
    return res.json({ success: true });
  } catch (err) {
    console.error('Delete enquiry error:', err);
    return res.status(500).json({ error: 'Failed to delete enquiry' });
  }
});

// GET /api/admin/email-status  (protected)
router.get('/email-status', authMiddleware, (_req, res) => {
  const configured = !!(process.env.SMTP_USER && process.env.SMTP_PASS);
  return res.json({
    configured,
    notify_email: process.env.NOTIFY_EMAIL || null,
    smtp_user:    process.env.SMTP_USER    || null,
  });
});

// POST /api/admin/test-email  (protected)
router.post('/test-email', authMiddleware, async (req, res) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return res.status(400).json({ error: 'SMTP credentials not configured. Set SMTP_USER and SMTP_PASS.' });
  }

  const to = process.env.NOTIFY_EMAIL || process.env.SMTP_USER;

  try {
    const transporter = nodemailer.createTransport({
      host:   process.env.SMTP_HOST || 'smtp.gmail.com',
      port:   parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    await transporter.verify();
    await transporter.sendMail({
      from:    `"Nayra Realttors" <${process.env.SMTP_USER}>`,
      to,
      subject: 'Test Email — Nayra Realttors Email is Working',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:480px;">
          <div style="background:#1a3a2e;padding:20px 24px;border-radius:8px 8px 0 0;">
            <h2 style="color:#fff;margin:0;font-size:18px;">Email Test Successful</h2>
          </div>
          <div style="background:#fff;padding:24px;border:1px solid #c8ddd0;border-top:none;border-radius:0 0 8px 8px;">
            <p style="color:#1a3a2e;font-size:14px;">Your email notifications are configured correctly.</p>
            <p style="color:#7a8a7e;font-size:13px;">Sent at: ${new Date().toLocaleString('en-IN')}</p>
            <p style="color:#7a8a7e;font-size:12px;margin-top:16px;">Nayra Realttors · nayrarealttors.com</p>
          </div>
        </div>
      `,
    });

    console.log(`[email:test] Test email sent to ${to}`);
    return res.json({ success: true, message: `Test email sent to ${to}` });
  } catch (err) {
    console.error('[email:test]', err.message);
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
