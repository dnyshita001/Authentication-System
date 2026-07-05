const express = require("express");
const { login, getCaptcha } = require("./authControllers");

const router = express.Router();

router.get("/captcha", getCaptcha);
router.post("/login", login);

module.exports = router;