import nodemailer from 'nodemailer';

// Gmail SMTP. EMAIL_USER = tu correo de Gmail completo (ej. algo@gmail.com).
// EMAIL_PASSWORD = una "contraseña de aplicación" de 16 caracteres (NO tu
// contraseña normal de Gmail). Se pueden REUSAR las mismas variables del
// proyecto de los 72 Ángeles.
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export function hasMailCredentials() {
  return Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASSWORD);
}

export async function sendRestoreCodeEmail(toEmail, code) {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: toEmail,
    subject: '✦ Tu código para restaurar Premium — Tu Carta BaZi',
    html: `
      <div style="font-family:Georgia,serif;max-width:420px;margin:0 auto;padding:24px;background:#0d0820;color:#f0e8ff;">
        <p style="letter-spacing:.2em;font-size:11px;color:#e2b93a;font-weight:bold;">TU CARTA BAZI · 四柱八字</p>
        <p style="font-size:15px;">Usa este código para restaurar tu compra Premium:</p>
        <p style="font-size:32px;font-weight:bold;letter-spacing:.15em;color:#e2b93a;margin:16px 0;">${code}</p>
        <p style="font-size:13px;color:#c0a8e0;">Vence en 10 minutos. Si no lo pediste tú, ignora este correo.</p>
      </div>
    `,
  });
}
