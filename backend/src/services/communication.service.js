const { sendEmailViaProvider } = require('./providers/email.provider');
const { sendSMSViaProvider } = require('./providers/sms.provider');
const { mongoose } = require('../config/mongo');
const MessageLog = require('../models/mongo/MessageLog.model');

const logMessageToMongo = async ({ channel, recipient, subject = null, body, status = 'SENT', provider = 'system', errorMessage = null }) => {
  if (mongoose.connection.readyState !== 1) return;
  try {
    await MessageLog.create({
      channel,
      recipient: String(recipient || 'UNKNOWN'),
      subject,
      body: String(body || ''),
      status,
      provider,
      errorMessage,
      sentAt: new Date(),
    });
  } catch (err) {
    console.warn('[MessageLog] Non-blocking log error:', err.message);
  }
};

const sendSMS = async (to, message) => {
  try {
    const res = await sendSMSViaProvider({ to, message });
    logMessageToMongo({
      channel: 'SMS',
      recipient: to,
      body: message,
      status: res?.mocked ? 'MOCKED' : 'SENT',
      provider: res?.provider || 'sms',
    });
    return res;
  } catch (err) {
    logMessageToMongo({
      channel: 'SMS',
      recipient: to,
      body: message,
      status: 'FAILED',
      errorMessage: err.message,
    });
    throw err;
  }
};

const sendEmail = async (to, subject, htmlContent) => {
  try {
    const res = await sendEmailViaProvider({ to, subject, htmlContent });
    logMessageToMongo({
      channel: 'EMAIL',
      recipient: to,
      subject,
      body: htmlContent,
      status: res?.mocked ? 'MOCKED' : 'SENT',
      provider: res?.provider || 'email',
    });
    return res;
  } catch (err) {
    logMessageToMongo({
      channel: 'EMAIL',
      recipient: to,
      subject,
      body: htmlContent,
      status: 'FAILED',
      errorMessage: err.message,
    });
    throw err;
  }
};

const sendOTP = async (user, otp) => {
  const { getStudentOtpTemplate } = require('./emailTemplate.service');
  const message = `Your Shree Dhaneshkumar Jasvantlal Maheta High School password reset OTP is ${otp}. Valid for 15 minutes. Do not share this code with anyone.`;

  let targetEmail = user.email;
  let targetPhone = user.phone;

  if (!targetEmail && user.studentProfile?.parents?.length) {
    const parentObj = user.studentProfile.parents[0]?.parent;
    if (parentObj?.email) targetEmail = parentObj.email;
    if (parentObj?.user?.email) targetEmail = parentObj.user.email;
    if (!targetPhone && parentObj?.phone) targetPhone = parentObj.phone;
  }
  if (!targetEmail && user.staffProfile?.email) {
    targetEmail = user.staffProfile.email;
  }

  const html = getStudentOtpTemplate({
    studentName: user.identifier,
    grNumber: user.identifier,
    otp: otp,
  });

  if (targetPhone) {
    sendSMS(targetPhone, message).catch(() => {});
  }
  if (targetEmail) {
    sendEmail(targetEmail, 'DJMHS ERP — Security Verification OTP', html).catch(() => {});
  }
  return true;
};

module.exports = {
  sendSMS,
  sendEmail,
  sendOTP,
};
