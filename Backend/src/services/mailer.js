// mailer.js: Sends transactional emails via Brevo API with a console fallback for local dev. Written by Arun.
const https = require('https');

async function sendMail({ to, subject, html }) {
  const apiKey = process.env.BREVO_API_KEY;
  const sender = process.env.MAIL_FROM;

  if (!apiKey || !sender) {
    console.log('\n================ [MAILER - CONSOLE FALLBACK] ================');
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body:    ${html}`);
    console.log('=============================================================\n');
    return { delivered: false, mode: 'console' };
  }

  const payload = JSON.stringify({
    sender: { email: sender, name: 'TenantOS' },
    to: [{ email: to }],
    subject,
    htmlContent: html,
  });

  return new Promise((resolve, reject) => {
    const req = https.request(
      'https://api.brevo.com/v3/smtp/email',
      {
        method: 'POST',
        headers: {
          'api-key': apiKey,
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve({ delivered: true, mode: 'brevo', statusCode: res.statusCode });
          } else {
            reject(new Error(`Brevo API error (${res.statusCode}): ${data}`));
          }
        });
      }
    );

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

module.exports = { sendMail };
