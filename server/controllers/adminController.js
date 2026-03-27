const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { buildApplicationViews } = require('../utils/applicationView');
const { closeExpiredJobs, expireInterviews } = require('../utils/jobStatus');
const { deleteCompanyCascade, deleteStudentCascade } = require('../utils/cascadeDelete');

const getStudents = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 });
    const profiles = await Student.find({ userId: { $in: students.map((s) => s._id) } });
    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));
    const result = students.map((student) => {
      const p = profileMap.get(student._id.toString());
      return {
        _id: student._id,
        id: student._id,
        name: student.name,
        email: student.email,
        isActive: student.isActive,
        department: p?.department || '',
        year: p?.yearOrSemester || '',
        cgpa: p?.cgpa ?? null,
        skills: p?.skills || '',
        resumeUrl: p?.resumeUrl || '',
        profile: p ? {
          enrollmentNumber: p.enrollmentNumber,
          department: p.department,
          yearOrSemester: p.yearOrSemester,
          phone: p.phone,
          cgpa: p.cgpa,
          skills: p.skills || '',
          resumeUrl: p.resumeUrl || '',
        } : null,
      };
    });
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch students', error: error.message });
  }
};

const deleteStudent = async (req, res) => {
  try {
    const deletedStudent = await deleteStudentCascade(req.params.id);
    if (!deletedStudent) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    return res.status(200).json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete student', error: error.message });
  }
};

const createCompany = async (req, res) => {
  try {
    const { name, hrName, email, phone, location } = req.body;
    if (!name || !hrName || !email || !phone || !location) {
      return res.status(400).json({ success: false, message: 'All company fields are required' });
    }
    const existing = await Company.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Company email already exists' });
    }
    const company = await Company.create({
      name,
      hrName,
      email: email.toLowerCase(),
      phone,
      location,
    });
    return res.status(201).json({ success: true, data: company });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create company', error: error.message });
  }
};

const getCompanies = async (req, res) => {
  try {
    const companies = await Company.find({}).sort({ createdAt: -1 });
    const normalizedCompanies = companies.map((company) => ({
      _id: company._id,
      id: company._id,
      name: company.name,
      hrName: company.hrName,
      email: company.email,
      phone: company.phone,
      location: company.location,
      userId: company.userId || null,
    }));
    return res.status(200).json({ success: true, data: normalizedCompanies });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch companies', error: error.message });
  }
};

const updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, hrName, email, phone, location } = req.body;
    const company = await Company.findById(id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }
    if (name !== undefined) company.name = name;
    if (hrName !== undefined) company.hrName = hrName;
    if (email !== undefined) company.email = email.toLowerCase();
    if (phone !== undefined) company.phone = phone;
    if (location !== undefined) company.location = location;
    await company.save();
    return res.status(200).json({ success: true, data: company });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update company', error: error.message });
  }
};

const deleteCompany = async (req, res) => {
  try {
    const deletedCompany = await deleteCompanyCascade(req.params.id);
    if (!deletedCompany) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }
    return res.status(200).json({ success: true, message: 'Company deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete company', error: error.message });
  }
};

const createJob = async (req, res) => {
  try {
    const { companyId, title, description, type, eligibility, packageOrStipend, lastDate, status } = req.body;
    if (!companyId || !title || !description || !type || !eligibility || !packageOrStipend || !lastDate) {
      return res.status(400).json({ success: false, message: 'All job fields are required' });
    }
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }
    const job = await Job.create({
      companyId,
      title,
      description,
      type,
      eligibility,
      packageOrStipend,
      lastDate,
      status: status || 'Open',
    });
    return res.status(201).json({ success: true, data: job });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to create job', error: error.message });
  }
};

const getJobs = async (req, res) => {
  try {
    await closeExpiredJobs();
    const jobs = await Job.find({}).populate('companyId', 'name').sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: jobs });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch jobs', error: error.message });
  }
};

const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    const fields = ['companyId', 'title', 'description', 'type', 'eligibility', 'packageOrStipend', 'lastDate', 'status'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });
    await job.save();
    return res.status(200).json({ success: true, data: job });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update job', error: error.message });
  }
};

const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    await Application.deleteMany({ jobId: job._id });
    await Job.deleteOne({ _id: job._id });
    return res.status(200).json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete job', error: error.message });
  }
};

const getApplications = async (req, res) => {
  try {
    await closeExpiredJobs();
    await expireInterviews();
    const applications = await Application.find({})
      .populate('studentId', 'name email')
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', select: 'name email location hrName phone' },
      })
      .sort({ createdAt: -1 });
    const normalizedApplications = await buildApplicationViews(applications);
    return res.status(200).json({ success: true, data: normalizedApplications });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch applications', error: error.message });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, interviewDate } = req.body;
    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }
    if (status) {
      application.status = status;
    }
    if (interviewDate !== undefined) {
      application.interviewDate = interviewDate || null;
    }
    await application.save();
    return res.status(200).json({ success: true, message: 'Application status updated successfully', data: application });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update application', error: error.message });
  }
};

const getReportSummary = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalCompanies = await Company.countDocuments({});
    const totalJobs = await Job.countDocuments({});
    const totalApplications = await Application.countDocuments({});
    const selectedCount = await Application.countDocuments({ status: 'Selected' });
    const openJobs = await Job.countDocuments({ status: 'Open' });
    return res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalCompanies,
        totalJobs,
        totalApplications,
        selectedCount,
        openJobs,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch report summary', error: error.message });
  }
};

module.exports = {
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
};
