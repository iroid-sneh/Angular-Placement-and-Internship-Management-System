const Student = require('../models/Student');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Company = require('../models/Company');
const fs = require('fs');
const path = require('path');
const { closeExpiredJobs, expireInterviews } = require('../utils/jobStatus');

const getStudentProfile = async (req, res) => {
  try {
    const profile = await Student.findOne({ userId: req.user.id }).populate('userId', 'name email');
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }
    // Flatten the populated data for easier frontend consumption
    const profileObj = profile.toObject();
    if (profileObj.userId) {
      profileObj.fullName = profileObj.userId.name;
      profileObj.email = profileObj.userId.email;
      delete profileObj.userId;
    }
    return res.status(200).json({ success: true, data: profileObj });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch profile', error: error.message });
  }
};

const updateStudentProfile = async (req, res) => {
  try {
    const { enrollmentNumber, department, yearOrSemester, phone, cgpa, skills, backlogs } = req.body;
    const profile = await Student.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }
    if (enrollmentNumber !== undefined) profile.enrollmentNumber = enrollmentNumber;
    if (department !== undefined) profile.department = department;
    if (yearOrSemester !== undefined) profile.yearOrSemester = yearOrSemester;
    if (phone !== undefined) profile.phone = phone;
    if (cgpa !== undefined) profile.cgpa = cgpa;
    if (skills !== undefined) profile.skills = skills;
    if (backlogs !== undefined) profile.backlogs = backlogs;
    await profile.save();
    return res.status(200).json({ success: true, message: 'Profile updated successfully', data: profile });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update profile', error: error.message });
  }
};

const uploadResume = async (req, res) => {
  try {
    const { resumeUrl } = req.body;
    const fileResumeUrl = req.file ? `/resumes/${req.file.filename}` : '';
    const finalResumeUrl = fileResumeUrl || resumeUrl;
    if (!finalResumeUrl) {
      return res.status(400).json({ success: false, message: 'Resume file or resumeUrl is required' });
    }
    const profile = await Student.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }
    if (profile.resumeUrl && profile.resumeUrl.startsWith('/resumes/')) {
      const oldResumePath = path.join(__dirname, '../public', profile.resumeUrl.replace(/^\/+/, ''));
      if (fs.existsSync(oldResumePath)) {
        fs.unlinkSync(oldResumePath);
      }
    }
    profile.resumeUrl = finalResumeUrl;
    await profile.save();
    return res.status(200).json({ success: true, message: 'Resume updated successfully', data: profile });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to upload resume', error: error.message });
  }
};

const deleteResume = async (req, res) => {
  try {
    const profile = await Student.findOne({ userId: req.user.id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found' });
    }
    if (profile.resumeUrl && profile.resumeUrl.startsWith('/resumes/')) {
      const resumePath = path.join(__dirname, '../public', profile.resumeUrl.replace(/^\/+/, ''));
      if (fs.existsSync(resumePath)) {
        fs.unlinkSync(resumePath);
      }
    }
    profile.resumeUrl = '';
    await profile.save();
    return res.status(200).json({ success: true, message: 'Resume deleted successfully', data: profile });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to delete resume', error: error.message });
  }
};

const browseJobs = async (req, res) => {
  try {
    await closeExpiredJobs();
    const jobs = await Job.find({ status: 'Open' })
      .populate('companyId', 'name location')
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: jobs });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch jobs', error: error.message });
  }
};

const applyToJob = async (req, res) => {
  try {
    await closeExpiredJobs();
    const { jobId } = req.params;
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    if (job.status !== 'Open') {
      return res.status(400).json({ success: false, message: 'Job is closed' });
    }
    const profile = await Student.findOne({ userId: req.user.id });
    if (!profile || !profile.resumeUrl) {
      return res.status(400).json({ success: false, message: 'Upload resume before applying' });
    }
    const existing = await Application.findOne({ studentId: req.user.id, jobId });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Already applied for this job' });
    }
    const application = await Application.create({ studentId: req.user.id, jobId });
    return res.status(201).json({ success: true, message: 'Application submitted successfully', data: application });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to apply for job', error: error.message });
  }
};

const getMyApplications = async (req, res) => {
  try {
    await closeExpiredJobs();
    await expireInterviews({ studentId: req.user.id });
    const applications = await Application.find({ studentId: req.user.id })
      .populate({
        path: 'jobId',
        populate: { path: 'companyId', model: Company, select: 'name' },
      })
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: applications });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch applications', error: error.message });
  }
};

module.exports = {
  getStudentProfile,
  updateStudentProfile,
  uploadResume,
  deleteResume,
  browseJobs,
  applyToJob,
  getMyApplications,
};
