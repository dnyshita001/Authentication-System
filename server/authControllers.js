const { sendLoginEmail } = require("./sendEmail");

let currentCaptcha = "";

const generateCaptcha = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let value = "";

  for (let index = 0; index < 5; index += 1) {
    value += chars[Math.floor(Math.random() * chars.length)];
  }

  currentCaptcha = value;
  return value;
};

const isCaptchaValid = (input) => {
  if (!input || !currentCaptcha) {
    return false;
  }

  return input.toUpperCase() === currentCaptcha.toUpperCase();
};

exports.getCaptcha = (req, res) => {
  res.json({ captcha: generateCaptcha() });
};

exports.login = async (req, res) => {
  try {
    const { userId, password, captcha, email } = req.body;

    if (!userId || !password || !captcha || !email) {
      return res.status(400).json({ success: false, message: "User ID, password, captcha, and email are required." });
    }

    if (!isCaptchaValid(String(captcha))) {
      return res.status(400).json({ success: false, message: "Captcha verification failed. Please try again." });
    }

    if (!/^\S+@\S+\.\S+$/.test(String(email))) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    }

    const expectedUserId = process.env.AUTH_USER_ID || "demo";
    const expectedPassword = process.env.AUTH_PASSWORD || "Demo@123";

    if (String(userId).trim() !== expectedUserId || String(password) !== expectedPassword) {
      return res.status(401).json({ success: false, message: "Invalid user ID or password." });
    }

    const mailResult = await sendLoginEmail({
      toEmail: String(email),
      userId: String(userId),
    });

    if (!mailResult.ok) {
      return res.status(502).json({
        success: false,
        message: mailResult.message || "Authentication succeeded but the confirmation email could not be delivered.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Authentication successful. A login confirmation email has been sent.",
      emailSent: true,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ success: false, message: "Unable to complete authentication right now." });
  }
};