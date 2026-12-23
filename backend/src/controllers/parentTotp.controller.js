const crypto = require('crypto');
const QRCode = require('qrcode');
const prisma = require('../config/db');
const config = require('../config');
const jwtUtils = require('../utils/jwt.utils');
const { getClientIp } = require('../utils/ip.utils');
const {
  encryptSecret,
  decryptSecret,
  createTotpQr,
  verifyTotpWithStep,
  generateRecoveryCodes,
  hashCode,
  hashRawToken,
} = require('../utils/totp');

const SETUP_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 5 * 60 * 1000; // 5 minutes

const sanitizeParentForClient = (parent) => {
  if (!parent) return null;
  const {
    totpSecretEnc,
    totpSetupToken,
    totpSetupExpires,
    totpRecoveryCodes,
    ...safeParent
  } = parent;

  return {
    id: safeParent.id,
    identifier: safeParent.email || safeParent.phone,
    email: safeParent.email,
    phone: safeParent.phone,
    preferredLanguage: safeParent.preferredLanguage || 'en',
    isActive: safeParent.isActive,
    totpEnabled: Boolean(safeParent.totpEnabled),
    role: { name: 'PARENT' },
    parentProfile: safeParent,
  };
};

/**
 * ADMIN ONLY: Generate or regenerate a 15-minute one-time Authenticator setup link + QR code for a Parent.
 */
const adminCreateSetupLink = async (req, res, next) => {
  try {
    const { parentId } = req.body || {};
    const targetParentId = parentId ? String(parentId).trim() : '';

    if (!targetParentId) {
      return res.status(400).json({
        success: false,
        message: 'A valid parentId is required.',
      });
    }

    const parent = await prisma.parent.findFirst({
      where: { id: targetParentId, deletedAt: null },
      select: { id: true },
    });

    if (!parent) {
      return res.status(404).json({
        success: false,
        message: 'Parent guardian record not found.',
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = hashRawToken(rawToken);
    const expiresAt = new Date(Date.now() + SETUP_TOKEN_TTL_MS);

    // Do NOT wipe totpSecretEnc or totpEnabled until parent confirms the new 6-digit code
    await prisma.parent.update({
      where: { id: parent.id },
      data: {
        totpSetupToken: hashedToken,
        totpSetupExpires: expiresAt,
        totpFailedCount: 0,
        totpLockedUntil: null,
      },
    });

    const baseFrontendUrl = (process.env.FRONTEND_URL || config.frontendUrl || 'http://localhost:5173').replace(/\/+$/, '');
    const setupUrl = `${baseFrontendUrl}/parent/setup-authenticator?token=${rawToken}`;
    const qrDataUrl = await QRCode.toDataURL(setupUrl, {
      width: 240,
      margin: 2,
    });

    res.status(200).json({
      success: true,
      message: 'One-time Authenticator setup link and QR code generated (valid for 15 minutes).',
      data: {
        setupUrl,
        qrDataUrl,
        expiresAt: expiresAt.toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUBLIC (Token-Gated, Parent only): Initialize TOTP setup and return QR + manual key.
 */
const initSetup = async (req, res, next) => {
  try {
    const { token } = req.body || {};
    if (!token || typeof token !== 'string') {
      return res.status(400).json({ success: false, message: 'Setup token is required.' });
    }

    const hashedToken = hashRawToken(token);
    const parent = await prisma.parent.findFirst({
      where: {
        totpSetupToken: hashedToken,
        totpSetupExpires: { gt: new Date() },
        deletedAt: null,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        phone: true,
      },
    });

    if (!parent) {
      return res.status(400).json({
        success: false,
        message: 'This setup link is invalid or has expired. Please request a new link from the school office.',
      });
    }

    const accountLabel = parent.email || parent.phone || parent.id;
    const { secret, qrDataUrl } = await createTotpQr(accountLabel);
    const pendingToken = encryptSecret(
      JSON.stringify({
        pid: parent.id,
        s: secret,
        exp: Date.now() + SETUP_TOKEN_TTL_MS,
      })
    );

    res.status(200).json({
      success: true,
      data: {
        qrDataUrl,
        manualKey: secret,
        accountLabel,
        pendingToken,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUBLIC (Token-Gated, Parent only): Verify first 6-digit code, enable TOTP, and return 8 recovery codes once.
 */
const confirmSetup = async (req, res, next) => {
  try {
    const { token, code, pendingToken } = req.body || {};
    if (!token || !code || !pendingToken) {
      return res.status(400).json({
        success: false,
        message: 'Setup token, pending session, and 6-digit verification code are required.',
      });
    }

    const hashedToken = hashRawToken(token);
    const parent = await prisma.parent.findFirst({
      where: {
        totpSetupToken: hashedToken,
        totpSetupExpires: { gt: new Date() },
        deletedAt: null,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (!parent) {
      return res.status(400).json({
        success: false,
        message: 'This setup session is invalid or expired. Please reload or request a new setup link.',
      });
    }

    let pendingPayload = null;
    try {
      pendingPayload = JSON.parse(decryptSecret(pendingToken));
    } catch {
      pendingPayload = null;
    }

    if (!pendingPayload || pendingPayload.pid !== parent.id || !pendingPayload.s || pendingPayload.exp < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'This setup session has expired. Please reload the setup page.',
      });
    }

    const plainSecret = pendingPayload.s;
    const step = verifyTotpWithStep(code, plainSecret);

    if (step === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid 6-digit code. Please check your Authenticator app clock and try again.',
      });
    }

    const plainRecoveryCodes = generateRecoveryCodes(8);
    const hashedRecoveryCodes = plainRecoveryCodes.map((c) => hashCode(c));

    await prisma.parent.update({
      where: { id: parent.id },
      data: {
        totpSecretEnc: encryptSecret(plainSecret),
        totpEnabled: true,
        totpLastUsedStep: step,
        totpSetupToken: null,
        totpSetupExpires: null,
        totpRecoveryCodes: hashedRecoveryCodes,
        totpFailedCount: 0,
        totpLockedUntil: null,
      },
    });

    res.status(200).json({
      success: true,
      message: 'Authenticator App enabled successfully. Save your recovery codes in a safe place.',
      data: {
        recoveryCodes: plainRecoveryCodes,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUBLIC (Parent only): Passwordless login with 6-digit TOTP or XXXX-XXXX recovery code.
 */
const loginWithTotp = async (req, res, next) => {
  try {
    const { identifier, code, rememberMe } = req.body || {};
    const cleanId = String(identifier || '').trim();
    const cleanCode = String(code || '').trim();

    if (!cleanId || !cleanCode) {
      return res.status(400).json({
        success: false,
        message: 'Registered mobile/email and Authenticator code are required.',
      });
    }

    const parent = await prisma.parent.findFirst({
      where: {
        deletedAt: null,
        OR: [
          { email: { equals: cleanId, mode: 'insensitive' } },
          { phone: cleanId },
        ],
      },
      include: {
        students: {
          include: {
            student: { include: { division: { include: { standard: true } } } },
          },
        },
      },
    });

    if (!parent || !parent.isActive || !parent.totpEnabled || !parent.totpSecretEnc) {
      return res.status(401).json({
        success: false,
        error: 'Authentication Failed',
        message: 'Invalid parent credentials or authenticator code.',
      });
    }

    if (parent.totpLockedUntil && new Date(parent.totpLockedUntil) > new Date()) {
      const remainMinutes = Math.ceil((new Date(parent.totpLockedUntil).getTime() - Date.now()) / 60000);
      return res.status(423).json({
        success: false,
        error: 'Account Temporarily Locked',
        message: `Too many invalid attempts. Please try again in ${remainMinutes} minute(s).`,
      });
    }

    const normalizedDigits = cleanCode.replace(/\s+/g, '');
    const isSixDigitTotp = /^\d{6}$/.test(normalizedDigits);

    let verified = false;
    let matchedStep = null;
    let updatedRecoveryCodes = null;

    if (isSixDigitTotp) {
      const plainSecret = decryptSecret(parent.totpSecretEnc);
      const step = verifyTotpWithStep(normalizedDigits, plainSecret);
      if (step !== null && (parent.totpLastUsedStep === null || step > parent.totpLastUsedStep)) {
        verified = true;
        matchedStep = step;
      }
    } else {
      const storedHashes = Array.isArray(parent.totpRecoveryCodes) ? parent.totpRecoveryCodes : [];
      const candidateHash = hashCode(cleanCode);
      const matchIdx = storedHashes.findIndex((h) => h === candidateHash);
      if (matchIdx !== -1) {
        verified = true;
        updatedRecoveryCodes = storedHashes.filter((_, idx) => idx !== matchIdx);
      }
    }

    if (!verified) {
      const nextFailed = (parent.totpFailedCount || 0) + 1;
      const lockData =
        nextFailed >= LOCKOUT_MAX_ATTEMPTS
          ? { totpFailedCount: nextFailed, totpLockedUntil: new Date(Date.now() + LOCKOUT_DURATION_MS) }
          : { totpFailedCount: nextFailed };

      await prisma.parent.update({
        where: { id: parent.id },
        data: lockData,
      });

      return res.status(401).json({
        success: false,
        error: 'Authentication Failed',
        message:
          nextFailed >= LOCKOUT_MAX_ATTEMPTS
            ? 'Too many invalid attempts. Please try again in 5 minutes.'
            : 'Invalid parent credentials or authenticator code.',
      });
    }

    // Issue JWT (actorType: 'PARENT') + ParentSession
    const activeSessions = await prisma.parentSession.findMany({
      where: { parentId: parent.id, expiresAt: { gt: new Date() } },
      select: { id: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const parentIdentifier = parent.email || parent.phone;
    const jwtPayload = {
      sub: parent.id,
      actorType: 'PARENT',
      role: 'PARENT',
      identifier: parentIdentifier,
    };
    const token = jwtUtils.generateAccessToken(jwtPayload);
    const refreshToken = jwtUtils.generateRefreshToken(jwtPayload, Boolean(rememberMe));

    const expiresDurationMs = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
    const expiresAt = new Date(Date.now() + expiresDurationMs);
    const clientIp = getClientIp(req);

    const parentUpdateData = {
      totpFailedCount: 0,
      totpLockedUntil: null,
      ...(matchedStep !== null ? { totpLastUsedStep: matchedStep } : {}),
      ...(updatedRecoveryCodes !== null ? { totpRecoveryCodes: updatedRecoveryCodes } : {}),
    };

    const dbTasks = [
      prisma.parent.update({
        where: { id: parent.id },
        data: parentUpdateData,
      }),
      prisma.parentSession.create({
        data: {
          parentId: parent.id,
          token,
          refreshToken,
          device: req.headers['user-agent'] || 'Web Browser Client',
          ipAddress: clientIp,
          expiresAt,
        },
      }),
      prisma.auditLog.create({
        data: {
          userId: null,
          actorName: parentIdentifier,
          action: 'LOGIN_SUCCESS',
          entity: 'PARENT',
          entityId: parent.id,
          reason: matchedStep !== null ? 'Parent TOTP login' : 'Parent recovery code login',
          ipAddress: clientIp,
        },
      }),
    ];

    if (activeSessions.length >= 5) {
      dbTasks.push(prisma.parentSession.delete({ where: { id: activeSessions[0].id } }));
    }

    await Promise.all(dbTasks);

    res.status(200).json({
      success: true,
      message: 'Authentication successful.',
      token,
      refreshToken,
      user: sanitizeParentForClient(parent),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  adminCreateSetupLink,
  initSetup,
  confirmSetup,
  loginWithTotp,
};
