const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { authorizeRoles } = require('../middleware/rbac.middleware');
const crmController = require('../controllers/crm.controller');
const { mongoose } = require('../config/mongo');
const MessageLog = require('../models/mongo/MessageLog.model');

router.use(authenticate);

// Announcements / Notices (MongoDB)
router.get('/announcements', authorizeRoles('ADMIN', 'TEACHER', 'STUDENT', 'PARENT'), crmController.getAnnouncements);
router.post('/announcements', authorizeRoles('ADMIN'), crmController.broadcastAnnouncement);

// Outgoing Message Logs (SMS, Email, OTP stored in MongoDB)
router.get('/messages', authorizeRoles('ADMIN', 'TEACHER'), async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ success: true, data: [] });
    }
    const { channel } = req.query;
    const filter = {};
    if (channel && ['SMS', 'EMAIL', 'OTP'].includes(channel)) {
      filter.channel = channel;
    }
    const docs = await MessageLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    const data = docs.map((d) => ({ ...d, id: d._id.toString(), _id: undefined }));
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
