const express = require("express");
const router = express.Router();

const upload = require("../middlewares/multer");
const { uploadImage } = require("../controllers/uploadController");

// single image upload
router.post("/", upload.single("photo"), uploadImage);

module.exports = router;
