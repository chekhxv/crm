const express = require("express");
const router = express.Router();
const controller = require("../controllers/auth");

router.post("/login", controller.authenficateUser);

module.exports = router;