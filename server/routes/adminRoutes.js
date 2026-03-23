const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const {
  getStudents,
  deleteStudent,
  createCompany,
  getCompanies,
  updateCompany,
  deleteCompany,
  createJob,
  getJobs,
  updateJob,
  deleteJob,
  getApplications,
  updateApplicationStatus,
  getReportSummary,
} = require('../controllers/adminController');

router.use(auth, authorize('admin'));

router.get("/students", getStudents);
router.delete("/students/:id", deleteStudent);

router.post("/companies", createCompany);
router.get("/companies", getCompanies);
router.put("/companies/:id", updateCompany);
router.delete("/companies/:id", deleteCompany);

router.post("/jobs", createJob);
router.get("/jobs", getJobs);
router.put("/jobs/:id", updateJob);
router.delete("/jobs/:id", deleteJob);

router.get("/applications", getApplications);
router.put("/applications/:id/status", updateApplicationStatus);

router.get("/reports/summary", getReportSummary);

module.exports = router;
