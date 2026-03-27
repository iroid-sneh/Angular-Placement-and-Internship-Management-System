const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const User = require('../models/User');
const { buildApplicationViews } = require('../utils/applicationView');
const { closeExpiredJobs, validateFutureDeadline, expireInterviews } = require('../utils/jobStatus');

const allowedApplicationStatuses = [
  'Applied',
  'Shortlisted',
  'Interview Scheduled',
  'Pending',
  'Accepted',
  'Selected',
  'Rejected',
];

const getCompanyProfile = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }

    return res.status(200).json({ success: true, data: company });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch company profile', error: error.message });
  }
};

const updateCompanyProfile = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }

    const { name, hrName, phone, location } = req.body;
    if (name !== undefined) company.name = name.trim();
    if (hrName !== undefined) company.hrName = hrName.trim();
    if (phone !== undefined) company.phone = phone.trim();
    if (location !== undefined) company.location = location.trim();

    await company.save();

    if (name !== undefined) {
      await User.findByIdAndUpdate(company.userId, { name: company.name });
    }

    return res.status(200).json({
      success: true,
      message: 'Company profile updated successfully',
      data: company,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update company profile', error: error.message });
  }
};

const getCompanyJobs = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }
    await closeExpiredJobs({ companyId: company._id });
    const jobs = await Job.find({ companyId: company._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: jobs });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch company jobs', error: error.message });
  }
};

const getCompanyApplicants = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }
    await closeExpiredJobs({ companyId: company._id });
    const jobs = await Job.find({ companyId: company._id }).select('_id');
    await expireInterviews({ jobId: { $in: jobs.map((job) => job._id) } });
    const applications = await Application.find({ jobId: { $in: jobs.map((job) => job._id) } })
      .populate('studentId', 'name email')
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'name email location hrName phone' },
      })
      .sort({ createdAt: -1 });
    const normalizedApplications = await buildApplicationViews(applications);
    return res.status(200).json({ success: true, data: normalizedApplications });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch applicants', error: error.message });
  }
};

const createCompanyJob = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }
    const { title, description, type, eligibility, packageOrStipend, lastDate, status, skills } = req.body;
    if (!title || !description || !type || !eligibility || !packageOrStipend || !lastDate) {
      return res.status(400).json({ success: false, message: 'All job fields are required' });
    }
    const deadlineValidation = validateFutureDeadline(lastDate);
    if (!deadlineValidation.valid) {
      return res.status(400).json({ success: false, message: deadlineValidation.message });
    }
    const job = await Job.create({
      companyId: company._id,
      title: title.trim(),
      description: description.trim(),
      type,
      eligibility: eligibility.trim(),
      packageOrStipend: packageOrStipend.trim(),
      lastDate: deadlineValidation.deadline,
      status: status || 'Open',
      skills: skills || [],
    });
    return res.status(201).json({ success: true, data: job });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create company job', error: error.message });
  }
};

const updateCompanyJob = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }
    const { id } = req.params;
    const job = await Job.findOne({ _id: id, companyId: company._id });
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    if (req.body.lastDate !== undefined) {
      const deadlineValidation = validateFutureDeadline(req.body.lastDate);
      if (!deadlineValidation.valid) {
        return res.status(400).json({ success: false, message: deadlineValidation.message });
      }
      job.lastDate = deadlineValidation.deadline;
    }

    const fields = ['title', 'description', 'type', 'eligibility', 'packageOrStipend', 'status', 'skills'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] === 'string' && field !== 'skills' && field !== 'type' && field !== 'status') {
          job[field] = req.body[field].trim();
          return;
        }

        job[field] = req.body[field];
      }
    });

    if (job.status === 'Open') {
      const deadlineValidation = validateFutureDeadline(job.lastDate);
      if (!deadlineValidation.valid) {
        return res.status(400).json({ success: false, message: 'Expired jobs cannot be reopened. Please extend the deadline first.' });
      }
    }

    await job.save();
    return res.status(200).json({ success: true, data: job });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update company job', error: error.message });
  }
};

const deleteCompanyJob = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }
    const { id } = req.params;
    const job = await Job.findOne({ _id: id, companyId: company._id });
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    await Application.deleteMany({ jobId: job._id });
    await Job.deleteOne({ _id: job._id });
    return res.status(200).json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete company job', error: error.message });
  }
};

const updateCompanyApplicantStatus = async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.user.id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }
    const { id } = req.params;
    const { status, interviewDate } = req.body;
    const application = await Application.findById(id).populate('jobId');
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    const applicationJob = application.jobId;
    if (!applicationJob || applicationJob.companyId?.toString() !== company._id.toString()) {
      return res.status(403).json({ success: false, message: 'You are not allowed to update this application' });
    }
    if (status) {
      if (!allowedApplicationStatuses.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid application status provided' });
      }
      application.status = status;
    }
    if (status === 'Interview Scheduled') {
      if (!interviewDate) {
        return res.status(400).json({ success: false, message: 'Interview date and time are required for interview scheduling' });
      }

      const parsedInterviewDate = new Date(interviewDate);
      if (Number.isNaN(parsedInterviewDate.getTime())) {
        return res.status(400).json({ success: false, message: 'Please provide a valid interview date and time' });
      }

      application.interviewDate = parsedInterviewDate;
    } else if (interviewDate !== undefined) {
      application.interviewDate = interviewDate ? new Date(interviewDate) : null;
    }

    if (status && status !== 'Interview Scheduled' && req.body.clearInterviewDate !== false) {
      application.interviewDate = null;
    }
    await application.save();
    return res.status(200).json({ success: true, data: application });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update applicant status', error: error.message });
  }
};

module.exports = {
  getCompanyProfile,
  updateCompanyProfile,
  getCompanyJobs,
  getCompanyApplicants,
  createCompanyJob,
  updateCompanyJob,
  deleteCompanyJob,
  updateCompanyApplicantStatus,
};
