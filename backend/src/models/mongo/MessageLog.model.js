const mongoose = require('mongoose');

const messageLogSchema = new mongoose.Schema(
  {
    channel: {
      type: String,
      enum: ['SMS', 'EMAIL', 'OTP'],
      required: true,
      index: true,
    },
    recipient: {
      type: String,
      required: true,
      index: true,
    },
    subject: {
      type: String,
      default: null,
    },
    body: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['SENT', 'FAILED', 'MOCKED'],
      default: 'SENT',
    },
    provider: {
      type: String,
      default: 'system',
    },
    errorMessage: {
      type: String,
      default: null,
    },
    sentAt: {
      type: Date,
      default: Date.now,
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
  }
);

messageLogSchema.index({ channel: 1, createdAt: -1 });
messageLogSchema.index({ recipient: 1, createdAt: -1 });

module.exports = mongoose.models.MessageLog || mongoose.model('MessageLog', messageLogSchema);
