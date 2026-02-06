const express = require("express");
const router = express.Router();

const { sendPhotos } = require("../controllers/mailController");

router.post("/", sendPhotos);

module.exports = router;
