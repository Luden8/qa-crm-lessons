const nodemailer = require('nodemailer');
const env = require('../config/env');
const logger = require('./logger');

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: false,
  ignoreTLS: true,
});

async function sendPasswordResetEmail(to, resetLink) {
  const info = await transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: 'Восстановление пароля — QA CRM',
    text: `Здравствуйте!\n\nДля сброса пароля перейдите по ссылке:\n${resetLink}\n\nСсылка действует 1 час.\nЕсли вы не запрашивали восстановление — просто проигнорируйте письмо.`,
    html: `
      <p>Здравствуйте!</p>
      <p>Для сброса пароля перейдите по <a href="${resetLink}">этой ссылке</a>.</p>
      <p>Ссылка действует 1 час. Если вы не запрашивали восстановление — просто проигнорируйте письмо.</p>
    `,
  });
  logger.log(`Письмо восстановления отправлено на ${to} (messageId=${info.messageId})`);
  return info;
}

module.exports = { sendPasswordResetEmail };
