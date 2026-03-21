require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./config/db');
const seedAdmin = require('./config/seed');

const Student = require('./models/Student');
const Company = require('./models/Company');
const Job = require('./models/Job');
const Application = require('./models/Application');

const { auth, authorize } = require('./middleware/auth');

const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const companyRoutes = require('./routes/companyRoutes');
const jobRoutes = require('./routes/jobRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();

// Connect to MongoDB and seed admin
connectDB().then(() => {
  seedAdmin();
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve uploaded files
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Auth Routes (public)
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);

// Protected Routes
app.use('/api/students', auth, studentRoutes);
app.use('/api/companies', auth, companyRoutes);
app.use('/api/jobs', auth, jobRoutes);
app.use('/api/applications', auth, applicationRoutes);

// Dashboard route - admin only
app.get('/api/dashboard', auth, authorize('admin'), async (req, res) => {
  try {
    const studentCount = await Student.countDocuments();
    const companyCount = await Company.countDocuments();
    const jobCount = await Job.countDocuments();
    const applicationCount = await Application.countDocuments();

    res.status(200).json({
      students: studentCount,
      companies: companyCount,
      jobs: jobCount,
      applications: applicationCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Student dashboard
app.get('/api/dashboard/student/:profileId', auth, authorize('student'), async (req, res) => {
  try {
    const student = await Student.findById(req.params.profileId);
    const applications = await Application.find({ studentId: req.params.profileId })
      .populate({ path: 'jobId', populate: { path: 'companyId' } });
    const jobCount = await Job.countDocuments();

    res.status(200).json({
      student,
      applications,
      totalJobs: jobCount,
      appliedCount: applications.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Company dashboard
app.get('/api/dashboard/company/:profileId', auth, authorize('company'), async (req, res) => {
  try {
    const company = await Company.findById(req.params.profileId);
    const jobs = await Job.find({ companyId: req.params.profileId });
    const jobIds = jobs.map(j => j._id);
    const applications = await Application.find({ jobId: { $in: jobIds } })
      .populate('studentId')
      .populate('jobId');

    res.status(200).json({
      company,
      jobs,
      applications,
      totalJobs: jobs.length,
      totalApplications: applications.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
