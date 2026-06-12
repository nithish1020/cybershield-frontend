const express = require('express');
const router = express.Router();
const {
  createCampaign,
  getCampaigns,
  trackOpen,
  trackClick,
  reportSimulation
} = require('../controllers/phishingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/campaigns')
  .post(protect, authorize('TRAINER', 'ADMIN'), createCampaign)
  .get(protect, getCampaigns);

// Public links for simulator action hooks (triggers open/click telemetry)
router.get('/interact/:campaignId/:userId/open', trackOpen);
router.get('/interact/:campaignId/:userId/click', trackClick);

// Student actions
router.post('/interact/:campaignId/report', protect, reportSimulation);

module.exports = router;
