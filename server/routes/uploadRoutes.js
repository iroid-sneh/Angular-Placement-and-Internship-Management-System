const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const Student = require('../models/Student');
const { auth, authorize } = require('../middleware/auth');
const User = require('../models/User');

// POST /api/upload/resume - Student uploads resume
router.post('/resume', auth, authorize('student'), (req, res) => {
  upload.single('resume')(req, res, async function (err) {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'File size exceeds 50MB limit' });
      }
      return res.status(400).json({ message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    try {
      const student = await Student.findById(req.user.profileId);
      if (!student) {
        return res.status(404).json({ message: 'Student profile not found' });
      }

      student.resume = req.file.filename;
      student.resumeOriginalName = req.file.originalname;
      await student.save();

      res.status(200).json({
        message: 'Resume uploaded successfully',
        resume: student.resume,
        resumeOriginalName: student.resumeOriginalName,
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });
});

// DELETE /api/upload/resume - Student deletes resume
router.delete('/resume', auth, authorize('student'), async (req, res) => {
  try {
    const student = await Student.findById(req.user.profileId);
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const fs = require('fs');
    const path = require('path');
    if (student.resume) {
      const filePath = path.join(__dirname, '../uploads/resumes', student.resume);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    student.resume = null;
    student.resumeOriginalName = null;
    await student.save();

    res.status(200).json({ message: 'Resume deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
