const Report = require('../models/Report');
const User = require('../models/User');

// @desc    Submit a threat report
// @route   POST /api/reports
// @access  Private
exports.submitReport = async (req, res) => {
  try {
    const { title, category, description, screenshot } = req.body;

    const report = await Report.create({
      userId: req.user._id,
      title,
      category,
      description,
      screenshot: screenshot || ''
    });

    // Award +5 security score points for taking the initiative to report a threat
    const user = await User.findById(req.user._id);
    user.securityScore = Math.min(100, (user.securityScore || 100) + 5);
    await user.save();

    res.status(201).json({
      success: true,
      data: report,
      message: 'Report submitted successfully. +5 Security Score awarded!'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all reports (Admin/Trainer sees all, Student sees their own)
// @route   GET /api/reports
// @access  Private
exports.getReports = async (req, res) => {
  try {
    let query = {};

    // Filter reports based on user role
    if (req.user.role === 'STUDENT') {
      query.userId = req.user._id;
    }

    const reports = await Report.find(query)
      .populate('userId', 'name email role')
      .sort('-createdAt');

    res.json({ success: true, count: reports.length, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update report status (Resolve threat)
// @route   PUT /api/reports/:id/status
// @access  Private (Trainer/Admin)
exports.updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Pending', 'Under Review', 'Resolved'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }

    const oldStatus = report.status;
    report.status = status;
    await report.save();

    // If newly resolved, reward the reporter user with an extra +10 security score points
    if (status === 'Resolved' && oldStatus !== 'Resolved') {
      const reportingUser = await User.findById(report.userId);
      if (reportingUser) {
        reportingUser.securityScore = Math.min(100, (reportingUser.securityScore || 100) + 10);
        
        // Award badge 'Threat Hunter' if they file multiple resolved reports
        const resolvedCount = await Report.countDocuments({ userId: report.userId, status: 'Resolved' });
        if (resolvedCount >= 3 && !reportingUser.badges.includes('Threat Hunter')) {
          reportingUser.badges.push('Threat Hunter');
        }

        await reportingUser.save();
      }
    }

    res.json({ success: true, data: report, message: `Report status updated to ${status}` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
