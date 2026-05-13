const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');

// @desc    Upload an image
// @route   POST /api/upload
// @access  Admin
router.post('/', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'Please upload a file' });
  }
  
  // Create full URL
  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  
  res.status(200).json({
    success: true,
    data: fileUrl
  });
});

module.exports = router;
