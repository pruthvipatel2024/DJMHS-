const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    titleEn: {
      type: String,
      required: true,
      trim: true,
    },
    titleGu: {
      type: String,
      default: null,
    },
    titleHi: {
      type: String,
      default: null,
    },
    contentEn: {
      type: String,
      required: true,
    },
    contentGu: {
      type: String,
      default: null,
    },
    contentHi: {
      type: String,
      default: null,
    },
    authorId: {
      type: String,
      required: true,
      index: true,
    },
    targetRole: {
      type: String,
      enum: ['ALL', 'ADMIN', 'TEACHER', 'STUDENT', 'PARENT'],
      default: 'ALL',
      index: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'NORMAL', 'HIGH', 'URGENT'],
      default: 'NORMAL',
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      versionKey: false,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  }
);

announcementSchema.index({ deletedAt: 1, targetRole: 1, publishedAt: -1 });
announcementSchema.index({ deletedAt: 1, createdAt: -1 });

module.exports = mongoose.models.Announcement || mongoose.model('Announcement', announcementSchema);
