const Job = require('../models/Job');

// GET all jobs (populate companyId)
const getAll = async (req, res) => {
  try {
    const jobs = await Job.find().populate('companyId');
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET job by ID (populate companyId)
const getById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('companyId');
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.status(200).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST create job
const create = async (req, res) => {
  try {
    const { companyId, title, description, type, eligibility, packageOrStipend, lastDate, skills } = req.body;

    if (!companyId || !title || !description || !type || !eligibility || !packageOrStipend || !lastDate) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!['Job', 'Internship'].includes(type)) {
      return res.status(400).json({ message: 'Type must be Job or Internship' });
    }

    const job = new Job({
      companyId,
      title: title.trim(),
      description: description.trim(),
      type,
      eligibility: eligibility.trim(),
      packageOrStipend: packageOrStipend.trim(),
      lastDate,
      skills: skills || [],
    });
    const savedJob = await job.save();
    res.status(201).json(savedJob);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// PUT update job
const update = async (req, res) => {
  try {
    const { companyId, title, description, type, eligibility, packageOrStipend, lastDate, skills } = req.body;

    if (!companyId || !title || !description || !type || !eligibility || !packageOrStipend || !lastDate) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!['Job', 'Internship'].includes(type)) {
      return res.status(400).json({ message: 'Type must be Job or Internship' });
    }

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      {
        companyId,
        title: title.trim(),
        description: description.trim(),
        type,
        eligibility: eligibility.trim(),
        packageOrStipend: packageOrStipend.trim(),
        lastDate,
        skills: skills || [],
      },
      {
        new: true,
        runValidators: true,
      }
    );
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.status(200).json(job);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE job
const remove = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.status(200).json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAll, getById, create, update, remove };
