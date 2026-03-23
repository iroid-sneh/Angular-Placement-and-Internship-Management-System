const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const {
  createCompanyJob,
  getCompanyJobs,
  updateCompanyJob,
  deleteCompanyJob,
  getCompanyApplicants,
  updateCompanyApplicantStatus,
} = require('../controllers/companyController');

router.use(auth, authorize('company'));

router.post("/jobs", createCompanyJob);
router.get("/jobs", getCompanyJobs);
router.put("/jobs/:id", updateCompanyJob);
router.delete("/jobs/:id", deleteCompanyJob);

router.get("/applicants", getCompanyApplicants);
router.put("/applicants/:id/status", updateCompanyApplicantStatus);

module.exports = router;
