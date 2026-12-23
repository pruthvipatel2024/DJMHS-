const crypto = require('crypto');
const { generateSecret, generateURI, verifySync } = require('otplib');
const QRCode = require('qrcode');

const ISSUER = 'DJMHS Parent Portal';
const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const getEncryptionKey = () => {
  const hexKey = (process.env.TOTP_ENCRYPTION_KEY || '').trim();
  if (!/^[0-9a-fA-F]{64}$/.test(hexKey)) {
    throw new Error('TOTP_ENCRYPTION_KEY must be configured as a 64-character hex string (32 bytes).');
  }
  return Buffer.from(hexKey, 'hex');
};

const encryptSecret = (plainSecret) => {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(String(plainSecret), 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
};

const decryptSecret = (encryptedPayload) => {
  const key = getEncryptionKey();
  const parts = String(encryptedPayload || '').split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted TOTP secret format.');
  }
  const [ivHex, tagHex, dataHex] = parts;
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]);
  return decrypted.toString('utf8');
};

const createTotpQr = async (identifier) => {
  const secret = generateSecret();
  const otpauthUrl = generateURI({
    issuer: ISSUER,
    label: String(identifier || 'Parent'),
    secret,
  });
  const qrDataUrl = await QRCode.toDataURL(otpauthUrl, {
    width: 240,
    margin: 2,
  });
  return { secret, qrDataUrl };
};

const verifyTotpWithStep = (token, plainSecret) => {
  const cleanToken = String(token || '').replace(/\s+/g, '');
  if (!/^\d{6}$/.test(cleanToken) || !plainSecret) {
    return null;
  }
  const result = verifySync({
    token: cleanToken,
    secret: plainSecret,
    epochTolerance: 30,
  });
  return result && result.valid ? result.timeStep : null;
};

const hashCode = (raw) => {
  const normalized = String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  return crypto.createHash('sha256').update(normalized).digest('hex');
};

const generateRecoveryCodes = (count = 8) => {
  const codes = [];
  for (let i = 0; i < count; i++) {
    const bytes = crypto.randomBytes(8);
    let raw = '';
    for (let j = 0; j < 8; j++) {
      raw += RECOVERY_ALPHABET[bytes[j] % RECOVERY_ALPHABET.length];
    }
    codes.push(`${raw.slice(0, 4)}-${raw.slice(4, 8)}`);
  }
  return codes;
};

const hashRawToken = (rawToken) => {
  return crypto.createHash('sha256').update(String(rawToken || '').trim()).digest('hex');
};

module.exports = {
  encryptSecret,
  decryptSecret,
  createTotpQr,
  verifyTotpWithStep,
  generateRecoveryCodes,
  hashCode,
  hashRawToken,
};
