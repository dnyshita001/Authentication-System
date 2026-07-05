require("dotenv").config();

const nodemailer = require("nodemailer");

const sendLoginEmail = async ({ toEmail, userId }) => {
  const smtpUser = process.env.EMAIL_USER;
  const smtpPass = process.env.EMAIL_PASS;
  const smtpHost = process.env.EMAIL_HOST || "smtp.gmail.com";
  const smtpPort = Number(process.env.EMAIL_PORT || 587);
  const fromEmail = process.env.FROM_EMAIL || smtpUser || "no-reply@example.com";

  if (!smtpUser || !smtpPass || smtpUser.includes("yourgmail") || smtpPass.includes("your_app_password")) {
    return {
      ok: false,
      skipped: true,
      message: "SMTP credentials are not configured. Update server/.env with real EMAIL_USER and EMAIL_PASS values to enable real email delivery.",
    };
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  const info = await transporter.sendMail({
    from: fromEmail,
    to: toEmail,
    subject: "Secure sign-in confirmation",
    text: `Hello ${userId}, your login request was successful. This is a confirmation email from the secure authentication system.`,
  });

  return {
    ok: true,
    skipped: false,
    messageId: info.messageId,
  };
};

module.exports = {
  sendLoginEmail,
};
