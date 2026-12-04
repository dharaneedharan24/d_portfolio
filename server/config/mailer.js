import nodemailer from 'nodemailer';

const isMailerConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

export const sendContactNotification = async ({ name, email, subject, message }) => {
  if (!isMailerConfigured()) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const recipient = process.env.CONTACT_NOTIFY_TO || process.env.SMTP_USER;

  await transporter.sendMail({
    from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
    to: recipient,
    replyTo: email,
    subject: `[Portfolio] ${subject}`,
    text: `New message from ${name} (${email})\n\nSubject: ${subject}\n\n${message}`,
    html: `
      <div style="font-family: Arial, sans-serif; background:#050b08; color:#e5f9ef; padding:24px; border:1px solid #10b981; border-radius:12px;">
        <h2 style="color:#00ff88; margin-top:0;">New Portfolio Contact Message</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <hr style="border-color:#10b98133;" />
        <p style="white-space:pre-wrap; line-height:1.6;">${escapeHtml(message)}</p>
      </div>
    `,
  });

  return { sent: true };
};

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
