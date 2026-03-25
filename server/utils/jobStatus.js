const Job = require('../models/Job');

const startOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const normalizeDeadline = (value) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  parsed.setHours(0, 0, 0, 0);
  return parsed;
};

const validateFutureDeadline = (value) => {
  const deadline = normalizeDeadline(value);
  if (!deadline) {
    return { valid: false, message: 'Please provide a valid application deadline date.' };
  }

  if (deadline <= startOfToday()) {
    return { valid: false, message: 'Last date to apply must be after today.' };
  }

  return { valid: true, deadline };
};

const closeExpiredJobs = async (filter = {}) => {
  await Job.updateMany(
    {
      ...filter,
      status: 'Open',
      lastDate: { $lt: startOfToday() },
    },
    { $set: { status: 'Closed' } }
  );
};

module.exports = {
  closeExpiredJobs,
  normalizeDeadline,
  validateFutureDeadline,
};
