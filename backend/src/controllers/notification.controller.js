const prisma = require('../config/db');
const { mongoose } = require('../config/mongo');
const Notification = require('../models/mongo/Notification.model');

const isMongoReady = () => mongoose.connection.readyState === 1;

/**
 * Get all notifications for the authenticated user (stored in MongoDB)
 */
const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    if (!isMongoReady()) {
      return res.status(200).json({ success: true, data: [], unreadCount: 0 });
    }

    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ recipientId: userId })
        .select('recipientId title message channel isRead sentAt createdAt')
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      Notification.countDocuments({ recipientId: userId, isRead: false }),
    ]);

    const formatted = notifications.map((n) => ({
      ...n,
      id: n._id.toString(),
      _id: undefined,
    }));

    res.status(200).json({
      success: true,
      data: formatted,
      unreadCount,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Mark a single notification as read (MongoDB)
 */
const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    if (!isMongoReady() || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }

    const updated = await Notification.findOneAndUpdate(
      { _id: id, recipientId: userId },
      { $set: { isRead: true } },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Notification not found' });
    }

    res.status(200).json({ success: true, data: updated.toJSON() });
  } catch (err) {
    next(err);
  }
};

/**
 * Mark all unread notifications for the user as read (MongoDB)
 */
const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    if (isMongoReady()) {
      await Notification.updateMany(
        { recipientId: userId, isRead: false },
        { $set: { isRead: true } }
      );
    }

    res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a single notification (MongoDB)
 */
const deleteNotification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    if (isMongoReady() && mongoose.Types.ObjectId.isValid(id)) {
      await Notification.deleteOne({ _id: id, recipientId: userId });
    }

    res.status(200).json({ success: true, message: 'Notification removed.' });
  } catch (err) {
    next(err);
  }
};

/**
 * Admin: Create / Broadcast an in-app notification to PostgreSQL users, stored in MongoDB
 */
const broadcastNotification = async (req, res, next) => {
  try {
    const { title, message, targetRole, recipientId } = req.body;

    if (!title || !message) {
      return res.status(400).json({ success: false, error: 'Title and message are required.' });
    }

    let recipientIds = [];
    if (recipientId) {
      recipientIds = [recipientId];
    } else {
      const userFilter = { deletedAt: null, isActive: true };
      if (targetRole && targetRole !== 'ALL') {
        const role = await prisma.role.findUnique({ where: { name: targetRole } });
        if (role) userFilter.roleId = role.id;
      }
      const targetUsers = await prisma.user.findMany({
        where: userFilter,
        select: { id: true },
      });
      recipientIds = targetUsers.map((u) => u.id);
    }

    if (recipientIds.length > 0 && isMongoReady()) {
      await Notification.insertMany(
        recipientIds.map((rId) => ({
          recipientId: rId,
          title,
          message,
          channel: 'IN_APP',
          isRead: false,
          sentAt: new Date(),
        }))
      );
    }

    res.status(201).json({
      success: true,
      message: `Notification broadcasted to ${recipientIds.length} recipient(s).`,
      count: recipientIds.length,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  broadcastNotification,
};
