const Application = require('../models/Application');

// GET all applications (populate studentId and jobId, jobId also populates companyId)
const getAll = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('studentId')
      .populate({
        path: 'jobId',
        populate: {
          path: 'companyId',
        },
      });
    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST create application
const create = async (req, res) => {
  try {
    const application = new Application(req.body);
    const savedApplication = await application.save();
    res.status(201).json(savedApplication);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// PUT update application status
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status || !['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be pending, approved, or rejected' });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('studentId').populate({ path: 'jobId', populate: { path: 'companyId' } });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.status(200).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAll, create, updateStatus };
