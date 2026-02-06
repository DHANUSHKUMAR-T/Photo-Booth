exports.uploadImage = (req, res) => {
    try {
      res.json({
        message: "Image uploaded successfully 📸",
        file: req.file.filename,
        path: req.file.path
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  };
  