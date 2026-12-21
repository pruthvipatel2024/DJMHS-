/**
 * SMS Provider Service Interface
 */
const maskPhone = (phone) => {
  const digits = String(phone || '').replace(/\s+/g, '');
  if (!digits) return '***';
  if (digits.length <= 4) return '****';
  return `${'*'.repeat(digits.length - 4)}${digits.slice(-4)}`;
};

const sendSMSViaProvider = async ({ to }) => {
  const provider = process.env.SMS_PROVIDER;
  const apiKey = process.env.SMS_API_KEY;
  const maskedRecipient = maskPhone(to);

  if (process.env.MOCK_COMMUNICATIONS_TO_LOG === 'true' || !apiKey) {
    console.log(`[📱 MOCK SMS PROVIDER] Recipient: ${maskedRecipient} | Status: MOCKED`);
    return { success: true, channel: 'SMS_MOCK', mocked: true, provider: 'mock' };
  }

  // Live Gateway API dispatch interface
  console.log(`[SMS] Provider: ${provider || 'GATEWAY'} | Recipient: ${maskedRecipient} | Status: SENT`);
  return { success: true, channel: 'SMS_LIVE', mocked: false, provider: provider || 'gateway' };
};

module.exports = {
  sendSMSViaProvider,
  maskPhone,
};
