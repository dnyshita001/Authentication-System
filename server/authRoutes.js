const express = require("express");
const { login, getCaptcha, verifyOtp } = require("./authControllers");

const router = express.Router();

router.get("/captcha", getCaptcha);
router.post("/login", login);
router.post("/verify-otp", verifyOtp);

module.exports = router;