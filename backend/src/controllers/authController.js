import bcrypt from 'bcryptjs';
import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../utils/jwt.js';

const sanitizeUser = (user) => ({
  id: Number(user.id),
  username: user.username,
  email: user.email,
  displayName: user.display_name,
  bio: user.bio,
  profilePictureUrl: user.profile_picture_url,
  createdAt: user.created_at
});

export const register = asyncHandler(async (req, res) => {
  const username = req.body.username.trim().toLowerCase();
  const email = req.body.email.trim().toLowerCase();
  const password = req.body.password;
  const displayName = req.body.displayName?.trim() || req.body.username.trim();
  const bio = req.body.bio?.trim() || null;
  const profilePictureUrl = req.body.profilePictureUrl?.trim() || null;

  const [existingUsers] = await db.query(
    'SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1',
    [email, username]
  );

  if (existingUsers.length) {
    throw new ApiError(409, 'Email or username already exists');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [insertResult] = await db.query(
    `INSERT INTO users (username, email, password_hash, display_name, bio, profile_picture_url)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [username, email, passwordHash, displayName, bio, profilePictureUrl]
  );

  const [users] = await db.query(
    `SELECT id, username, email, display_name, bio, profile_picture_url, created_at
     FROM users
     WHERE id = ?`,
    [insertResult.insertId]
  );

  const user = sanitizeUser(users[0]);
  const token = signToken({ userId: user.id });
  setAuthCookie(res, token);

  return sendSuccess(res, {
    status: 201,
    message: 'Registration successful',
    data: { user }
  });
});

export const login = asyncHandler(async (req, res) => {
  const identifier = req.body.identifier.trim().toLowerCase();
  const password = req.body.password;

  const [users] = await db.query(
    `SELECT id, username, email, password_hash, display_name, bio, profile_picture_url, created_at
     FROM users
     WHERE email = ? OR username = ?
     LIMIT 1`,
    [identifier, identifier]
  );

  if (!users.length) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const user = users[0];
  const isPasswordValid = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const token = signToken({ userId: Number(user.id) });
  setAuthCookie(res, token);

  return sendSuccess(res, {
    message: 'Login successful',
    data: { user: sanitizeUser(user) }
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);

  return sendSuccess(res, {
    message: 'Logout successful'
  });
});

export const getCurrentUser = asyncHandler(async (req, res) =>
  sendSuccess(res, {
    data: { user: sanitizeUser(req.user) }
  })
);
