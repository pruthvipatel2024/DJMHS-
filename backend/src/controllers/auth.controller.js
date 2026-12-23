const prisma = require('../config/db');
const jwtUtils = require('../utils/jwt.utils');
const { getClientIp } = require('../utils/ip.utils');
const { comparePassword, hashPassword, checkPasswordComplexity } = require('../utils/password.utils');
const { sendOTP } = require('../services/communication.service');

const login = async (req, res, next) => {
  try {
    const { identifier, password, rememberMe } = req.body;
    const cleanId = (identifier || '').trim();
    const cleanPass = password;

    // Resolve Staff/Admin user by Email, Phone, or Employee ID (Case-Insensitive)
    const user = await prisma.user.findFirst({
      where: {
        deletedAt: null,
        OR: [
          { identifier: { equals: cleanId, mode: 'insensitive' } },
          { email: { equals: cleanId, mode: 'insensitive' } },
          { phone: cleanId },
          { staffProfile: { empId: { equals: cleanId, mode: 'insensitive' } } },
          { staffProfile: { email: { equals: cleanId, mode: 'insensitive' } } },
          { staffProfile: { phone: cleanId } },
        ],
      },
      include: {
        role: true,
        staffProfile: {
          include: {
            department: true,
            classTeaching: {
              include: {
                division: {
                  include: { standard: true }
                }
              }
            }
          }
        },
      },
    });

    if (!user) {
      return res.status(401).json({ success: false, error: 'Authentication Failed', message: 'Invalid institutional credentials entered.' });
    }

    // Account active check
    if (!user.isActive || user.deletedAt !== null) {
      return res.status(403).json({ success: false, error: 'Account Suspended', message: 'Your account is currently inactive. Please contact the school administrative office.' });
    }

    // Student accounts do not have ERP portal logins (only Admin, Teacher, and Parent)
    if (user.role?.name === 'STUDENT') {
      return res.status(403).json({
        success: false,
        error: 'Portal Access Disabled',
        message: 'Student portal logins are not enabled. Parents, Teachers, and Administrators may sign in.',
      });
    }

    // Check account lockout status (5 consecutive failed attempts lock for 15 mins per PRD Chapter 1.8)
    if (user.isLocked && user.lockUntil && new Date(user.lockUntil) > new Date()) {
      const remainMinutes = Math.ceil((new Date(user.lockUntil).getTime() - Date.now()) / 60000);
      return res.status(423).json({
        success: false,
        error: 'Account Temporarily Locked',
        message: `Your account is temporarily locked due to repeated failed logins. Please try again after ${remainMinutes} minutes.`,
      });
    }

    // Verify Password
    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      const newFailedCount = user.failedLoginAttempts + 1;
      let updateData = { failedLoginAttempts: newFailedCount };

      if (newFailedCount >= 5) {
        updateData.isLocked = true;
        updateData.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minute lockout
      }

      await Promise.all([
        prisma.user.update({ where: { id: user.id }, data: updateData }),
        prisma.auditLog.create({
          data: {
            userId: user.id,
            actorName: user.identifier,
            action: 'LOGIN_FAILED',
            entity: 'USER',
            entityId: user.id,
            reason: `Invalid password attempt (${newFailedCount}/5)`,
            ipAddress: getClientIp(req),
          },
        }),
      ]);

      return res.status(401).json({
        success: false,
        error: 'Authentication Failed',
        message: newFailedCount >= 5
          ? 'Too many invalid attempts. Your account has been locked for 15 minutes.'
          : `Invalid institutional credentials. Attempt ${newFailedCount} of 5 before temporary lockout.`,
      });
    }

    // Check concurrent sessions (Admin/Staff limit 3, Student/Parent limit 5 per PRD Chapter 1.6.4)
    const activeSessions = await prisma.session.findMany({
      where: { userId: user.id, expiresAt: { gt: new Date() } },
      select: { id: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    const maxSessions = ['ADMIN', 'TEACHER'].includes(user.role.name) ? 3 : 5;

    // Generate Tokens & Persist Session (actorType: 'STAFF')
    const payload = { sub: user.id, actorType: 'STAFF', role: user.role.name, identifier: user.identifier };
    const token = jwtUtils.generateAccessToken(payload);
    const refreshToken = jwtUtils.generateRefreshToken(payload, rememberMe);

    const expiresDurationMs = rememberMe ? (30 * 24 * 60 * 60 * 1000) : (7 * 24 * 60 * 60 * 1000);
    const expiresAt = new Date(Date.now() + expiresDurationMs);
    const clientIp = getClientIp(req);

    const dbTasks = [
      prisma.session.create({
        data: {
          userId: user.id,
          token: token,
          refreshToken: refreshToken,
          device: req.headers['user-agent'] || 'Web Browser Client',
          ipAddress: clientIp,
          expiresAt: expiresAt,
        },
      }),
      prisma.auditLog.create({
        data: {
          userId: user.id,
          actorName: user.identifier,
          action: 'LOGIN_SUCCESS',
          entity: 'USER',
          entityId: user.id,
          ipAddress: clientIp,
        },
      }),
    ];

    if (user.failedLoginAttempts > 0 || user.isLocked || user.lockUntil !== null) {
      dbTasks.push(
        prisma.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: 0, isLocked: false, lockUntil: null },
        })
      );
    }

    if (activeSessions.length >= maxSessions) {
      // Evict the oldest active device session to maintain concurrent threshold
      dbTasks.push(prisma.session.delete({ where: { id: activeSessions[0].id } }));
    }

    await Promise.all(dbTasks);

    // Clean sensitive properties before sending payload
    const { passwordHash, resetOtp, resetOtpExpiry, ...safeUser } = user;

    res.status(200).json({
      success: true,
      message: 'Authentication successful.',
      token,
      refreshToken,
      user: safeUser,
    });
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { identifier } = req.body;
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { phone: identifier }, { identifier: identifier }],
        deletedAt: null,
      },
      include: {
        staffProfile: true,
      },
    });

    if (!user) {
      // Generic success message to prevent user enumeration attacks
      return res.status(200).json({ success: true, message: 'If an active institutional account exists with this identifier, a verification OTP has been sent via SMS/Email.' });
    }

    // Generate 6 digit numeric OTP valid for 15 minutes per PRD Chapter 1.6.2
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { resetOtp: otp, resetOtpExpiry: expiry },
    });

    await sendOTP(user, otp);

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        actorName: user.identifier,
        action: 'PASSWORD_RESET_REQUESTED',
        entity: 'USER',
        entityId: user.id,
        ipAddress: getClientIp(req),
      },
    });

    res.status(200).json({
      success: true,
      message: 'A 6-digit security OTP has been dispatched to your registered SMS/Email. Valid for 15 minutes.',
    });
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { identifier, otp, newPassword } = req.body;

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { phone: identifier }, { identifier: identifier }],
        deletedAt: null,
      },
    });

    if (!user || user.resetOtp !== otp || !user.resetOtpExpiry || new Date(user.resetOtpExpiry) < new Date()) {
      return res.status(400).json({ success: false, error: 'Invalid or Expired OTP', message: 'The OTP entered is incorrect or has expired. Please request a new code.' });
    }

    const complexity = checkPasswordComplexity(newPassword);
    if (!complexity.valid) {
      return res.status(400).json({ success: false, error: 'Password Policy Violation', message: complexity.message });
    }

    const hashedPassword = await hashPassword(newPassword);

    // Update password, clear OTP, unlock account, set firstLogin false, and invalidate all existing active sessions per PRD Chapter 1.6.3
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash: hashedPassword,
        resetOtp: null,
        resetOtpExpiry: null,
        isLocked: false,
        lockUntil: null,
        failedLoginAttempts: 0,
        isFirstLogin: false,
      },
    });

    await prisma.session.deleteMany({ where: { userId: user.id } });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        actorName: user.identifier,
        action: 'PASSWORD_RESET_COMPLETED',
        entity: 'USER',
        entityId: user.id,
        reason: 'Self-service OTP password recovery completed.',
        ipAddress: getClientIp(req),
      },
    });

    res.status(200).json({
      success: true,
      message: 'Password reset completed successfully! You may now sign in with your new credentials.',
    });
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    const token = req.sessionToken;
    const { invalidateSessionCache } = require('../middleware/auth.middleware');
    if (token) {
      if (req.actorType === 'PARENT') {
        invalidateSessionCache(`PARENT:${token}`);
        await prisma.parentSession.deleteMany({ where: { token } });
      } else {
        invalidateSessionCache(`STAFF:${token}`);
        await prisma.session.deleteMany({ where: { token } });
      }
    }
    res.status(200).json({ success: true, message: 'You have been logged out of this device successfully.' });
  } catch (err) {
    next(err);
  }
};

const logoutAllDevices = async (req, res, next) => {
  try {
    await prisma.session.deleteMany({ where: { userId: req.user.id } });
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        actorName: req.user.identifier,
        action: 'LOGOUT_ALL_DEVICES',
        entity: 'USER',
        entityId: req.user.id,
        ipAddress: getClientIp(req),
      },
    });
    res.status(200).json({ success: true, message: 'All active device sessions have been successfully terminated.' });
  } catch (err) {
    next(err);
  }
};

const getSessions = async (req, res, next) => {
  try {
    const sessions = await prisma.session.findMany({
      where: { userId: req.user.id, expiresAt: { gt: new Date() } },
      select: { id: true, device: true, ipAddress: true, createdAt: true, expiresAt: true, token: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = sessions.map(s => ({
      id: s.id,
      device: s.device,
      ipAddress: s.ipAddress,
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
      isCurrentDevice: s.token === req.sessionToken,
    }));

    res.status(200).json({ success: true, data: formatted });
  } catch (err) {
    next(err);
  }
};

const revokeSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    await prisma.session.deleteMany({
      where: { id: sessionId, userId: req.user.id },
    });
    res.status(200).json({ success: true, message: 'Targeted device session terminated.' });
  } catch (err) {
    next(err);
  }
};

const firstTimeChangePassword = async (req, res, next) => {
  try {
    const { newPassword, currentPassword } = req.body;

    // If this is a subsequent password change and currentPassword was supplied, verify it
    if (!req.user.isFirstLogin && currentPassword) {
      const isMatch = await comparePassword(currentPassword, req.user.passwordHash);
      if (!isMatch) {
        return res.status(400).json({ success: false, error: 'Incorrect Current Password', message: 'The current password entered is incorrect.' });
      }
    }

    const complexity = checkPasswordComplexity(newPassword);
    if (!complexity.valid) {
      return res.status(400).json({ success: false, error: 'Password Policy Violation', message: complexity.message });
    }

    const hashedPassword = await hashPassword(newPassword);
    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        passwordHash: hashedPassword,
        isFirstLogin: false,
        failedLoginAttempts: 0,
        isLocked: false,
        lockUntil: null,
      },
      include: {
        role: true,
        staffProfile: {
          include: {
            department: true,
            classTeaching: {
              include: {
                division: {
                  include: { standard: true }
                }
              }
            }
          }
        },
      },
    });

    // Invalidate stale in-memory session cache so upcoming requests immediately reflect isFirstLogin: false
    const { invalidateSessionCache } = require('../middleware/auth.middleware');
    invalidateSessionCache(req.sessionToken);

    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        actorName: req.user.identifier,
        action: req.user.isFirstLogin ? 'FIRST_LOGIN_PASSWORD_CHANGED' : 'PASSWORD_CHANGED',
        entity: 'USER',
        entityId: req.user.id,
        ipAddress: getClientIp(req),
      },
    });

    const { passwordHash, resetOtp, resetOtpExpiry, ...safeUser } = updatedUser;

    res.status(200).json({
      success: true,
      message: 'Your personal security password has been successfully established!',
      user: safeUser,
    });
  } catch (err) {
    next(err);
  }
};

const getCurrentUser = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, user: req.user });
  } catch (err) {
    next(err);
  }
};

const testEmailController = async (req, res, next) => {
  try {
    const { to } = req.body;
    const targetEmail = to || 'patelpruthvi671@gmail.com';
    const { sendEmail } = require('../services/communication.service');
    const result = await sendEmail(
      targetEmail,
      'DJMHS ERP — Live Diagnostic Test Email',
      `<h1>Live Email Delivery Test</h1><p>Sent to ${targetEmail} at ${new Date().toISOString()}</p>`
    );
    res.status(200).json({
      success: true,
      targetEmail,
      result,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message,
      stack: err.stack,
    });
  }
};

module.exports = {
  login,
  forgotPassword,
  resetPassword,
  logout,
  logoutAllDevices,
  getSessions,
  revokeSession,
  firstTimeChangePassword,
  getCurrentUser,
  testEmailController,
};
