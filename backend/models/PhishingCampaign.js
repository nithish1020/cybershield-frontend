const mongoose = require('mongoose');

const PhishingCampaignSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a campaign name/title'],
    trim: true
  },
  subject: {
    type: String,
    required: [true, 'Please add an email subject line']
  },
  body: {
    type: String,
    required: [true, 'Please add email body content']
  },
  fakeUrl: {
    type: String,
    required: [true, 'Please specify the simulation action link']
  },
  opened: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'User',
    default: []
  },
  clicked: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'User',
    default: []
  },
  reported: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'User',
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('PhishingCampaign', PhishingCampaignSchema);
