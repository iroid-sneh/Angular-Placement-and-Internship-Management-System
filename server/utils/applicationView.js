const Student = require('../models/Student');

const buildApplicationViews = async (applications) => {
  const studentUserIds = applications
    .map((application) => application.studentId?._id?.toString())
    .filter(Boolean);

  const studentProfiles = await Student.find({
    userId: { $in: studentUserIds },
  }).lean();

  const profileMap = new Map(
    studentProfiles.map((profile) => [profile.userId.toString(), profile])
  );

  return applications.map((applicationDoc) => {
    const application = applicationDoc.toObject ? applicationDoc.toObject() : applicationDoc;
    const studentUser = application.studentId || null;
    const studentProfile = studentUser ? profileMap.get(studentUser._id.toString()) : null;
    const job = application.jobId || null;
    const company = job?.companyId || null;

    return {
      _id: application._id,
      status: application.status,
      interviewDate: application.interviewDate || null,
      createdAt: application.createdAt,
      updatedAt: application.updatedAt,
      studentName: studentUser?.name || '',
      studentEmail: studentUser?.email || '',
      jobTitle: job?.title || '',
      companyName: company?.name || '',
      appliedAt: application.createdAt,
      student: studentUser
        ? {
            id: studentUser._id,
            name: studentUser.name,
            email: studentUser.email,
            enrollmentNumber: studentProfile?.enrollmentNumber || '',
            department: studentProfile?.department || '',
            yearOrSemester: studentProfile?.yearOrSemester || '',
            phone: studentProfile?.phone || '',
            cgpa: studentProfile?.cgpa ?? null,
            backlogs: studentProfile?.backlogs ?? null,
            skills: studentProfile?.skills || '',
            resumeUrl: studentProfile?.resumeUrl || '',
          }
        : null,
      job: job
        ? {
            id: job._id,
            title: job.title,
            type: job.type,
            packageOrStipend: job.packageOrStipend,
            eligibility: job.eligibility,
            lastDate: job.lastDate,
            status: job.status,
          }
        : null,
      company: company
        ? {
            id: company._id,
            name: company.name,
            email: company.email,
            location: company.location,
            hrName: company.hrName,
            phone: company.phone,
          }
        : null,
    };
  });
};

module.exports = {
  buildApplicationViews,
};
