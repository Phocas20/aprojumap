// Sends e-mail through SMTP when SMTP_HOST is configured in backend/.env.
// Without SMTP settings the message is printed in the backend console, so the
// password-reset flow can still be tested locally.
export const smtpConfigured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);

export async function sendMail({ to, subject, text, html }) {
  if (!smtpConfigured()) {
    console.log('\n[MAIL – SMTP not configured, printing instead]');
    console.log(`To: ${to}\nSubject: ${subject}\n\n${text}\n`);
    return { delivered: false };
  }
  const nodemailer = (await import('nodemailer')).default;
  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  await transporter.sendMail({
    from: process.env.MAIL_FROM || `APROJUMAP <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html
  });
  return { delivered: true };
}
