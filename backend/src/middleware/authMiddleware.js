import jwt from 'jsonwebtoken';
import db from '../config/db.js';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const getTokenFromRequest = (req) => {
  const cookieToken = req.cookies?.token;
  const authHeader = req.headers.authorization;

  if (cookieToken) {
    return cookieToken;
  }

  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }

  return null;
};

const loadUserFromToken = async (token) => {
  const payload = jwt.verify(token, env.JWT_SECRET);
  const [users] = await db.query(
    `SELECT id, username, email, display_name, bio, profile_picture_url, created_at
     FROM users
     WHERE id = ?`,
    [payload.userId]
  );

  if (!users.length) {
    throw new ApiError(401, 'Invalid authentication token');
  }

  return users[0];
};

export const authRequired = async (req, _res, next) => {
  try {
    const token = getTokenFromRequest(req);

    if (!token) {
      throw new ApiError(401, 'Authentication required');
    }

    req.user = await loadUserFromToken(token);
    next();
  } catch (error) {
    next(error.name === 'JsonWebTokenError' ? new ApiError(401, 'Invalid token') : error);
  }
};

export const optionalAuth = async (req, _res, next) => {
  try {
    const token = getTokenFromRequest(req);

    if (!token) {
      return next();
    }

    req.user = await loadUserFromToken(token);
    next();
  } catch (_error) {
    next();
  }
};
