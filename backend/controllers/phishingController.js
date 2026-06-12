const PhishingCampaign = require('../models/PhishingCampaign');
const User = require('../models/User');

// @desc    Create a phishing campaign
// @route   POST /api/phishing/campaigns
// @access  Private (Admin/Trainer)
exports.createCampaign = async (req, res) => {
  try {
    const { title, subject, body, fakeUrl } = req.body;

    if (!title || !subject || !body || !fakeUrl) {
      return res.status(400).json({ success: false, error: 'Please provide all campaign fields' });
    }

    const campaign = await PhishingCampaign.create({
      title,
      subject,
      body,
      fakeUrl
    });

    res.status(201).json({ success: true, data: campaign });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all phishing campaigns with aggregates (Admin/Trainer) or active simulator mail (Student)
// @route   GET /api/phishing/campaigns
// @access  Private
exports.getCampaigns = async (req, res) => {
  try {
    if (req.user.role === 'STUDENT') {
      // Students only see the content of campaigns to interact with them inside the mock mail simulator page
      const campaigns = await PhishingCampaign.find().select('title subject body fakeUrl');
      
      // Map interaction states for the student so they know if they clicked or reported
      const mapped = campaigns.map(camp => {
        return {
          _id: camp._id,
          title: camp.title,
          subject: camp.subject,
          body: camp.body,
          fakeUrl: camp.fakeUrl
        };
      });
      return res.json({ success: true, count: mapped.length, data: mapped });
    }

    // Admin/Trainer sees campaigns with tracking telemetry
    const campaigns = await PhishingCampaign.find().sort('-createdAt');
    res.json({ success: true, count: campaigns.length, data: campaigns });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Track simulation email opened
// @route   GET /api/phishing/interact/:campaignId/:userId/open
// @access  Public
exports.trackOpen = async (req, res) => {
  try {
    const { campaignId, userId } = req.params;

    const campaign = await PhishingCampaign.findById(campaignId);
    if (campaign) {
      if (!campaign.opened.includes(userId)) {
        campaign.opened.push(userId);
        await campaign.save();
      }
    }

    // Send 1x1 transparent GIF or simply a success JSON
    res.writeHead(200, { 'Content-Type': 'image/gif' });
    res.end(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Track simulation link click
// @route   GET /api/phishing/interact/:campaignId/:userId/click
// @access  Public
exports.trackClick = async (req, res) => {
  try {
    const { campaignId, userId } = req.params;

    const campaign = await PhishingCampaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).send('Invalid simulation link');
    }

    if (!campaign.clicked.includes(userId)) {
      campaign.clicked.push(userId);
      await campaign.save();

      // Deduct score: -15 security score points for falling for phishing
      const user = await User.findById(userId);
      if (user) {
        const currentScore = user.securityScore || 100;
        user.securityScore = Math.max(0, currentScore - 15);
        await user.save();
      }
    }

    // Redirect to phishing landing page warning
    // We can redirect to our React app's landing/simulator route with a query param
    const clientRedirectUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/phishing-warning?campaign=${campaignId}`;
    res.redirect(clientRedirectUrl);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Student reports simulation email
// @route   POST /api/phishing/interact/:campaignId/report
// @access  Private
exports.reportSimulation = async (req, res) => {
  try {
    const campaignId = req.params.campaignId;
    const userId = req.user._id;

    const campaign = await PhishingCampaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ success: false, error: 'Campaign not found' });
    }

    let newlyReported = false;

    if (!campaign.reported.includes(userId)) {
      campaign.reported.push(userId);
      await campaign.save();
      newlyReported = true;

      // Reward score: +15 security score points for reporting the threat, capped at 100
      const user = await User.findById(userId);
      if (user) {
        const currentScore = user.securityScore || 100;
        user.securityScore = Math.min(100, currentScore + 15);
        
        // Award badge 'Phishing Defender' if they report at least 2 simulation emails
        const reportedCount = await PhishingCampaign.countDocuments({ reported: userId });
        if (reportedCount >= 2 && !user.badges.includes('Phishing Defender')) {
          user.badges.push('Phishing Defender');
        }

        await user.save();
      }
    }

    res.json({
      success: true,
      message: newlyReported 
        ? 'Thank you for reporting this phishing attempt. +15 Security Score awarded!' 
        : 'This simulation campaign was already reported by you.'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
