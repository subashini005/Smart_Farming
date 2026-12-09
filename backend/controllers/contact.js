const { sendEmail } = require("../mail");

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_SUBMISSIONS_PER_WINDOW = 5;
const submissionsByIp = new Map();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function allowSubmission(ip, now = Date.now()) {
  const recentSubmissions = (submissionsByIp.get(ip) || [])
    .filter((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS);

  if (recentSubmissions.length >= MAX_SUBMISSIONS_PER_WINDOW) {
    submissionsByIp.set(ip, recentSubmissions);
    return false;
  }

  recentSubmissions.push(now);
  submissionsByIp.set(ip, recentSubmissions);
  return true;
}

exports.submitContactMessage = async (req, res) => {
  const { name, email, phone = "", subject, message, website = "" } = req.body || {};

  if (website) {
    return res.status(400).json({ message: "Invalid contact submission" });
  }

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof phone !== "string" ||
    typeof subject !== "string" ||
    typeof message !== "string"
  ) {
    return res.status(400).json({ message: "Please provide valid contact details" });
  }

  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  const cleanPhone = phone.trim();
  const cleanSubject = subject.trim().replace(/[\r\n]+/g, " ");
  const cleanMessage = message.trim();

  if (
    cleanName.length < 2 ||
    cleanName.length > 100 ||
    !isValidEmail(cleanEmail) ||
    cleanEmail.length > 254 ||
    cleanPhone.length > 32 ||
    (cleanPhone && !/^[+()\d.\-\s]+$/.test(cleanPhone)) ||
    cleanSubject.length < 2 ||
    cleanSubject.length > 120 ||
    cleanMessage.length < 10 ||
    cleanMessage.length > 4000
  ) {
    return res.status(400).json({ message: "Please check the contact form fields" });
  }

  const recipient = process.env.CONTACT_RECEIVER_EMAIL;
  if (!recipient) {
    console.error("Contact form is missing CONTACT_RECEIVER_EMAIL configuration");
    return res.status(503).json({ message: "Contact form is not configured" });
  }

  if (!allowSubmission(req.ip || req.socket.remoteAddress || "unknown")) {
    return res.status(429).json({ message: "Too many contact submissions. Please try again later." });
  }

  try {
    await sendEmail({
      to: recipient,
      replyTo: cleanEmail,
      subject: `Contact form: ${cleanSubject}`,
      text: [
        "New message from the AgriSense contact form",
        "",
        `Name: ${cleanName}`,
        `Email: ${cleanEmail}`,
        `Phone: ${cleanPhone || "Not provided"}`,
        `Topic: ${cleanSubject}`,
        "",
        "Message:",
        cleanMessage,
      ].join("\n"),
    });

    return res.status(200).json({ message: "Contact message sent successfully" });
  } catch (error) {
    console.error("Failed to send contact form email:", error);
    return res.status(502).json({ message: "Unable to send contact message" });
  }
};
