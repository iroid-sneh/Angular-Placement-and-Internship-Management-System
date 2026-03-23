const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const {
  getStudentProfile,
  updateStudentProfile,
  uploadResume,
  deleteResume,
  browseJobs,
  applyToJob,
  getMyApplications
} = require('../controllers/studentController');

// Ensure resumes directory exists
const dir = path.join(__dirname, '../public/resumes');
if (!fs.existsSync(dir)){
    fs.mkdirSync(dir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

router.use(auth, authorize('student'));

router.get("/profile", getStudentProfile);
router.put("/profile", updateStudentProfile);
router.post("/resume", upload.single("resume"), uploadResume);
router.delete("/resume", deleteResume);
router.get("/jobs", browseJobs);
router.post("/apply/:jobId", applyToJob);
router.get("/applications", getMyApplications);

module.exports = router;
