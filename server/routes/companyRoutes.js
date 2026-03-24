const express = require('express');
const router = express.Router();
const { auth, authorize } = require('../middleware/auth');
const {
  getCompanyProfile,
  updateCompanyProfile,
  createCompanyJob,
  getCompanyJobs,
  updateCompanyJob,
  deleteCompanyJob,
  getCompanyApplicants,
  updateCompanyApplicantStatus,
} = require('../controllers/companyController');

router.use(auth, authorize('company'));

router.get("/profile", getCompanyProfile);
router.put("/profile", updateCompanyProfile);

router.post("/jobs", createCompanyJob);
router.get("/jobs", getCompanyJobs);
router.put("/jobs/:id", updateCompanyJob);
router.delete("/jobs/:id", deleteCompanyJob);

router.get("/applicants", getCompanyApplicants);
router.put("/applicants/:id/status", updateCompanyApplicantStatus);

module.exports = router;
