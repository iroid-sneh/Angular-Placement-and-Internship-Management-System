const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Student = require('../models/Student');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');

const deleteResumeFile = (resumeUrl) => {
  if (!resumeUrl || !resumeUrl.startsWith('/resumes/')) {
    return;
  }

  const resumePath = path.join(__dirname, '../public', resumeUrl.replace(/^\/+/, ''));
  if (fs.existsSync(resumePath)) {
    fs.unlinkSync(resumePath);
  }
};

const deleteStudentCascade = async (id) => {
  const studentUser = await User.findOne({
    _id: id,
    role: 'student',
  });

  const studentProfile = studentUser
    ? await Student.findOne({ userId: studentUser._id })
    : await Student.findOne({ $or: [{ _id: id }, { userId: id }] }).populate('userId');

  const user = studentUser || studentProfile?.userId || null;
  if (!user) {
    return null;
  }

  const profile = studentProfile || await Student.findOne({ userId: user._id });
  if (profile?.resumeUrl) {
    deleteResumeFile(profile.resumeUrl);
  }

  await Application.deleteMany({ studentId: user._id });
  await Student.deleteMany({ userId: user._id });
  await User.deleteOne({ _id: user._id });

  return { userId: user._id };
};

const deleteCompanyCascade = async (id) => {
  const company = await Company.findOne({
    $or: [{ _id: id }, { userId: id }],
  });

  if (!company) {
    return null;
  }

  const jobs = await Job.find({ companyId: company._id }).select('_id');
  const jobIds = jobs.map((job) => job._id);

  if (jobIds.length > 0) {
    await Application.deleteMany({ jobId: { $in: jobIds } });
    await Job.deleteMany({ _id: { $in: jobIds } });
  }

  if (company.userId) {
    await User.deleteOne({ _id: company.userId });
  }

  await Company.deleteOne({ _id: company._id });

  return { companyId: company._id, userId: company.userId || null };
};

module.exports = {
  deleteCompanyCascade,
  deleteStudentCascade,
};
