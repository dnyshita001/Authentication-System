const { sendEmail } = require("./sendEmail");

let currentCaptcha = "";
const otpStore = new Map();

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

const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

const saveOtp = (email, otp) => {
  const normalizedEmail = normalizeEmail(email);
  const expiresAt = Date.now() + 5 * 60 * 1000;
  otpStore.set(normalizedEmail, { otp, expiresAt });
};

const verifyOtp = (email, otp) => {
  const normalizedEmail = normalizeEmail(email);
  const record = otpStore.get(normalizedEmail);

  if (!record) {
    return false;
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(email);
    return false;
  }

  if (record.otp !== otp) {
    return false;
  }

  otpStore.delete(email);
  return true;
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

    const otp = generateOtp();
    saveOtp(String(email), otp);

    const mailResult = await sendEmail({
      toEmail: String(email),
      subject: "Your login credentials and OTP",
      text: `Hello ${userId},\n\nYour login password is: ${password}\n\nYour OTP code is ${otp}. It expires in 5 minutes.\n\nIf you did not request this, please ignore this email.`,
    });

    if (!mailResult.ok) {
      return res.status(502).json({
        success: false,
        message: mailResult.message || "Authentication succeeded but the OTP email could not be delivered.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Authentication successful. A one-time OTP has been sent to your email.",
      emailSent: true,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ success: false, message: "Unable to complete authentication right now." });
  }
};

exports.verifyOtp = (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ success: false, message: "Email and OTP are required." });
  }

  if (!verifyOtp(String(email), String(otp).trim())) {
    return res.status(400).json({ success: false, message: "Invalid or expired OTP." });
  }

  return res.status(200).json({ success: true, message: "OTP verified successfully." });
};