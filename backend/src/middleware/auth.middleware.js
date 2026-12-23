const jwtUtils = require('../utils/jwt.utils');
const prisma = require('../config/db');

// In-memory session cache to avoid expensive joins on every single HTTP request
const sessionCache = new Map();
const SESSION_CACHE_TTL_MS = 60 * 1000; // 60 seconds

const invalidateSessionCache = (token) => {
  if (token) {
    sessionCache.delete(token);
  } else {
    sessionCache.clear();
  }
};

const isTransientDbError = (err) => {
  if (!err) return false;
  const code = String(err.code || '');
  const msg = String(err.message || err);
  return (
    code === 'P1001' ||
    code === 'P1017' ||
    msg.includes('P1001') ||
    msg.includes('P1017') ||
    msg.includes("Can't reach database server") ||
    msg.includes('ConnectionReset') ||
    msg.includes('10054') ||
    msg.includes('forcibly closed') ||
    msg.includes('ECONNRESET')
  );
};

const findSessionWithRetry = async (queryArgs) => {
  try {
    return await prisma.session.findUnique(queryArgs);
  } catch (err) {
    if (isTransientDbError(err)) {
      console.warn('[Auth] Transient PostgreSQL error on session lookup, retrying in 500ms:', err.code || err.message);
      await new Promise((resolve) => setTimeout(resolve, 500));
      return await prisma.session.findUnique(queryArgs);
    }
    throw err;
  }
};

const findParentSessionWithRetry = async (queryArgs) => {
  try {
    return await prisma.parentSession.findUnique(queryArgs);
  } catch (err) {
    if (isTransientDbError(err)) {
      console.warn('[Auth] Transient PostgreSQL error on parent session lookup, retrying in 500ms:', err.code || err.message);
      await new Promise((resolve) => setTimeout(resolve, 500));
      return await prisma.parentSession.findUnique(queryArgs);
    }
    throw err;
  }
};

const extractAndVerifyBearer = (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: 'Unauthorized', message: 'Missing or invalid authentication token.' });
    return null;
  }
  const token = authHeader.split(' ')[1];
  const decoded = jwtUtils.verifyAccessToken(token);
  if (!decoded) {
    invalidateSessionCache(token);
    res.status(401).json({ success: false, error: 'Token Expired or Invalid', message: 'Please sign in again to continue.' });
    return null;
  }
  return { token, decoded };
};

/**
 * Staff / Admin authentication (STRICTLY actorType: 'STAFF' -> prisma.session -> prisma.user)
 */
const authenticate = async (req, res, next) => {
  try {
    const verified = extractAndVerifyBearer(req, res);
    if (!verified) return;
    const { token, decoded } = verified;

    if (decoded.actorType !== 'STAFF') {
      return res.status(403).json({
        success: false,
        error: 'Access Denied',
        message: 'Staff or Administrator credentials are required for this endpoint.',
      });
    }

    const now = Date.now();
    const cached = sessionCache.get(`STAFF:${token}`);
    let session = null;

    if (cached && now < cached.expiresAt) {
      session = cached.session;
    } else {
      session = await findSessionWithRetry({
        where: { token },
        include: {
          user: {
            include: {
              role: true,
              staffProfile: {
                include: {
                  department: true,
                  classTeaching: {
                    include: {
                      division: { include: { standard: true } },
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (session) {
        sessionCache.set(`STAFF:${token}`, {
          session,
          expiresAt: now + SESSION_CACHE_TTL_MS,
        });
      }
    }

    if (!session || new Date(session.expiresAt) < new Date()) {
      invalidateSessionCache(`STAFF:${token}`);
      return res.status(401).json({ success: false, error: 'Session Expired', message: 'Your session has ended. Please log back in.' });
    }

    const user = session.user;
    if (!user || !user.isActive || user.deletedAt !== null) {
      invalidateSessionCache(`STAFF:${token}`);
      return res.status(403).json({ success: false, error: 'Account Deactivated', message: 'Your account has been deactivated. Contact Administrator.' });
    }

    if (user.isLocked && user.lockUntil && new Date(user.lockUntil) > new Date()) {
      const remainMinutes = Math.ceil((new Date(user.lockUntil).getTime() - Date.now()) / 60000);
      return res.status(423).json({
        success: false,
        error: 'Account Temporarily Locked',
        message: `Account is locked due to multiple failed login attempts. Try again in ${remainMinutes} minutes.`,
      });
    }

    const roleName = user.role?.name;
    const isStaffRole = roleName === 'ADMIN' || roleName === 'TEACHER';

    const isPasswordChangeEndpoint =
      req.originalUrl.includes('change-password') ||
      req.originalUrl.includes('first-time') ||
      req.originalUrl.includes('logout');

    if (user.isFirstLogin && isStaffRole && !isPasswordChangeEndpoint) {
      return res.status(403).json({
        success: false,
        error: 'First Login Password Change Required',
        message: 'You must set a secure password on your first login before accessing ERP features.',
        code: 'FIRST_LOGIN_CHANGE_REQUIRED',
      });
    }

    req.user = user;
    req.actorType = 'STAFF';
    req.sessionToken = token;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Parent authentication (STRICTLY actorType: 'PARENT' -> prisma.parentSession -> prisma.parent)
 */
const authenticateParent = async (req, res, next) => {
  try {
    const verified = extractAndVerifyBearer(req, res);
    if (!verified) return;
    const { token, decoded } = verified;

    if (decoded.actorType !== 'PARENT') {
      return res.status(403).json({
        success: false,
        error: 'Access Denied',
        message: 'Parent portal credentials are required for this endpoint.',
      });
    }

    const now = Date.now();
    const cached = sessionCache.get(`PARENT:${token}`);
    let parentSession = null;

    if (cached && now < cached.expiresAt) {
      parentSession = cached.session;
    } else {
      parentSession = await findParentSessionWithRetry({
        where: { token },
        include: {
          parent: {
            include: {
              students: {
                include: {
                  student: {
                    include: { division: { include: { standard: true } } },
                  },
                },
              },
            },
          },
        },
      });

      if (parentSession) {
        sessionCache.set(`PARENT:${token}`, {
          session: parentSession,
          expiresAt: now + SESSION_CACHE_TTL_MS,
        });
      }
    }

    if (!parentSession || new Date(parentSession.expiresAt) < new Date()) {
      invalidateSessionCache(`PARENT:${token}`);
      return res.status(401).json({ success: false, error: 'Session Expired', message: 'Your session has ended. Please sign in again.' });
    }

    const parent = parentSession.parent;
    if (!parent || !parent.isActive || parent.deletedAt !== null) {
      invalidateSessionCache(`PARENT:${token}`);
      return res.status(403).json({ success: false, error: 'Account Deactivated', message: 'Your guardian account is inactive. Contact the school office.' });
    }

    const { totpSecretEnc, totpSetupToken, totpSetupExpires, totpRecoveryCodes, ...safeParent } = parent;

    req.parent = safeParent;
    req.actorType = 'PARENT';
    req.sessionToken = token;
    // Normalized request identity for shared portal controllers
    req.user = {
      id: safeParent.id,
      identifier: safeParent.email || safeParent.phone,
      preferredLanguage: safeParent.preferredLanguage || 'en',
      role: { name: 'PARENT' },
      parentProfile: safeParent,
    };
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Shared portal/read authentication: dispatches strictly by actorType ('STAFF' vs 'PARENT').
 */
const authenticateAny = async (req, res, next) => {
  const verified = extractAndVerifyBearer(req, res);
  if (!verified) return;
  const { decoded } = verified;

  if (decoded.actorType === 'PARENT') {
    return authenticateParent(req, res, next);
  }
  if (decoded.actorType === 'STAFF') {
    return authenticate(req, res, next);
  }
  return res.status(401).json({
    success: false,
    error: 'Unauthorized',
    message: 'Unrecognized session actor type. Please sign in again.',
  });
};

const authorize = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ success: false, error: 'Forbidden', message: 'User role permissions not defined.' });
    }

    const userRole = req.user.role.name;
    if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: 'Access Denied',
        message: `Action requires one of the following roles: [${allowedRoles.join(', ')}]. Your active role is '${userRole}'.`,
      });
    }
    next();
  };
};

module.exports = {
  authenticate,
  authenticateParent,
  authenticateAny,
  authorize,
  invalidateSessionCache,
};
