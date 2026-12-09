require("dotenv").config();

const BREVO_EMAIL_API = "https://api.brevo.com/v3/smtp/email";

async function sendEmail({ to, subject, text, replyTo }) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;

  if (!apiKey || !senderEmail) {
    throw new Error("BREVO_API_KEY and BREVO_SENDER_EMAIL must be configured");
  }

  const response = await fetch(BREVO_EMAIL_API, {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": apiKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { email: senderEmail, name: "Smart Farming" },
      to: [{ email: to }],
      subject,
      textContent: text,
      ...(replyTo ? { replyTo: { email: replyTo } } : {}),
    }),
  });

  if (!response.ok) {
    const responseBody = await response.text();
    throw new Error(`Brevo email request failed (${response.status}): ${responseBody}`);
  }
}

module.exports = { sendEmail };
