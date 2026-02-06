const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const sessionId = req.query.sessionId;

    if (!sessionId) {
      return cb(new Error("sessionId is required"), null);
    }

    const sessionPath = path.join(
      __dirname,
      "..",
      "uploads",
      "sessions",
      sessionId
    );

    fs.mkdirSync(sessionPath, { recursive: true });
    cb(null, sessionPath);
  },

  filename: (req, file, cb) => {
    const uniqueName = `photo_${Date.now()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only images allowed"), false);
  }
};

module.exports = multer({ storage, fileFilter });
