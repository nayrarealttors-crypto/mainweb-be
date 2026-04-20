const express    = require('express');
const router     = express.Router();
const nodemailer = require('nodemailer');
const store      = require('../lib/store');

// POST /api/enquiries — submit an enquiry
router.post('/', (req, res) => {
  try {
    const {
      name         = '',
      email        = '',
      mobile       = '',
      project_name = '',
      project_type = '',
      source       = 'website',
    } = req.body;

    if (!name.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const enquiry = store.insert({
      name:         name.trim(),
      email:        email.trim(),
      mobile:       mobile.trim(),
      project_name: project_name.trim(),
      project_type: project_type.trim(),
      source,
    });

    sendNotificationEmail(enquiry).catch(err => console.error('[email:notify]', err.message));
    if (enquiry.email) sendConfirmationEmail(enquiry).catch(err => console.error('[email:confirm]', err.message));

    return res.status(201).json({ success: true, enquiry });
  } catch (err) {
    console.error('Enquiry error:', err);
    return res.status(500).json({ error: 'Failed to save enquiry' });
  }
});

// ------------------------------------------------------------------ helpers
function createTransporter() {
  return nodemailer.createTransport({
    host:   process.env.SMTP_HOST || 'smtp.gmail.com',
    port:   parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function sendNotificationEmail(enquiry) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;

  await createTransporter().sendMail({
    from:    `"Nayra Realttors" <${process.env.SMTP_USER}>`,
    to:      process.env.NOTIFY_EMAIL || process.env.SMTP_USER,
    subject: `New Enquiry — ${enquiry.name} (${enquiry.project_name || 'General'})`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;">
        <h2 style="color:#1a3a2e;margin-bottom:16px;">New Enquiry Received</h2>
        <table cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px;">
          <tr style="background:#e8f5ee;"><td style="padding:10px 14px;font-weight:600;color:#1a3a2e;width:120px;">Name</td><td style="padding:10px 14px;">${enquiry.name}</td></tr>
          <tr><td style="padding:10px 14px;font-weight:600;color:#1a3a2e;">Email</td><td style="padding:10px 14px;">${enquiry.email || '—'}</td></tr>
          <tr style="background:#e8f5ee;"><td style="padding:10px 14px;font-weight:600;color:#1a3a2e;">Mobile</td><td style="padding:10px 14px;">${enquiry.mobile || '—'}</td></tr>
          <tr><td style="padding:10px 14px;font-weight:600;color:#1a3a2e;">Project</td><td style="padding:10px 14px;">${enquiry.project_name || '—'}</td></tr>
          <tr style="background:#e8f5ee;"><td style="padding:10px 14px;font-weight:600;color:#1a3a2e;">Type</td><td style="padding:10px 14px;">${enquiry.project_type || '—'}</td></tr>
          <tr><td style="padding:10px 14px;font-weight:600;color:#1a3a2e;">Time</td><td style="padding:10px 14px;">${new Date(enquiry.created_at).toLocaleString('en-IN')}</td></tr>
        </table>
        <p style="margin-top:16px;font-size:12px;color:#7a8a7e;">Nayra Realttors · nayrarealttors.com</p>
      </div>
    `,
  });
}

async function sendConfirmationEmail(enquiry) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;

  await createTransporter().sendMail({
    from:    `"Nayra Realttors" <${process.env.SMTP_USER}>`,
    to:      enquiry.email,
    subject: `We received your enquiry — Nayra Realttors`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;">
        <div style="background:#1a3a2e;padding:24px 28px;border-radius:8px 8px 0 0;">
          <h1 style="color:#fff;font-size:20px;margin:0;">Nayra Realttors</h1>
          <p style="color:#a8d5ba;font-size:13px;margin:4px 0 0;">Your enquiry has been received</p>
        </div>
        <div style="background:#fff;padding:28px;border:1px solid #c8ddd0;border-top:none;border-radius:0 0 8px 8px;">
          <p style="font-size:15px;color:#1a3a2e;">Hi <strong>${enquiry.name}</strong>,</p>
          <p style="font-size:14px;color:#444;line-height:1.6;">
            Thank you for reaching out to us. We have received your enquiry and our team will get back to you shortly.
          </p>
          <div style="background:#f0f7f3;border-radius:8px;padding:16px 20px;margin:20px 0;font-size:14px;">
            <p style="margin:0 0 8px;font-weight:600;color:#1a3a2e;">Your Enquiry Details</p>
            ${enquiry.project_name ? `<p style="margin:4px 0;color:#444;">Property: <strong>${enquiry.project_name}</strong></p>` : ''}
            ${enquiry.project_type ? `<p style="margin:4px 0;color:#444;">Category: <strong>${enquiry.project_type}</strong></p>` : ''}
            <p style="margin:4px 0;color:#444;">Mobile: <strong>${enquiry.mobile || '—'}</strong></p>
          </div>
          <p style="font-size:14px;color:#444;line-height:1.6;">If you have any immediate questions, feel free to contact us:</p>
          <p style="font-size:14px;color:#444;">
            📞 <a href="tel:+918065489910" style="color:#2d6a4f;text-decoration:none;">+91 80 6548 9910</a><br/>
            ✉️ <a href="mailto:Info@nayrarealttors.com" style="color:#2d6a4f;text-decoration:none;">Info@nayrarealttors.com</a>
          </p>
          <p style="font-size:13px;color:#7a8a7e;margin-top:24px;border-top:1px solid #e0ede5;padding-top:16px;">
            Nayra Realttors · <a href="https://nayrarealttors.com" style="color:#2d6a4f;">nayrarealttors.com</a>
          </p>
        </div>
      </div>
    `,
  });
}

module.exports = router;
