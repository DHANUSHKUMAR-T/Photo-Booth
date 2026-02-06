const fs = require("fs");
const path = require("path");
const transporter = require("../utils/mailer");

exports.sendPhotos = async (req, res) => {
  try {
    const { emails, sessionId } = req.body;

    if (!emails || !sessionId) {
      return res.status(400).json({ error: "emails and sessionId required" });
    }

    const sessionPath = path.join(
      __dirname,
      "..",
      "uploads",
      "sessions",
      sessionId
    );

    if (!fs.existsSync(sessionPath)) {
      return res.status(404).json({ error: "Session not found" });
    }

    const files = fs.readdirSync(sessionPath);

    // ✅ REQUIRE EXACTLY 3 IMAGES
    if (files.length < 3) {
      return res.status(400).json({
        error: `Not enough photos. Expected 3, found ${files.length}`
      });
    }

    const attachments = files.map(file => ({
      filename: file,
      path: path.join(sessionPath, file)
    }));

    await transporter.sendMail({
      from: `"Photo Booth 📸" <${process.env.EMAIL_USER}>`,
      to: emails.join(","),
      subject: "Your Photo Booth Memories 📸",
      html: `
        <h2>Thank you for using our Photo Booth!</h2>
        <p>Your photos are attached below 🎉</p>
      `,
      attachments
    });

    // 🔥 DELETE SESSION AFTER MAIL
    fs.rmSync(sessionPath, { recursive: true, force: true });

    res.json({ message: "Photos sent successfully ✉️" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};


