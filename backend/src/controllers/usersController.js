import { DEFAULT_POST_LANE } from '../constants/postLanes.js';
import db from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

const MAX_LIMIT = 50;

const parsePagination = (query, defaultLimit = 10) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || defaultLimit, 1), MAX_LIMIT);
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

const mapBasicUser = (row) => ({
  id: Number(row.id),
  username: row.username,
  displayName: row.display_name,
  bio: row.bio,
  profilePictureUrl: row.profile_picture_url,
  createdAt: row.created_at
});

const POST_SELECT_FIELDS = `
  p.id,
  p.title,
  p.content,
  p.lane,
  p.created_at,
  p.updated_at,
  u.id AS author_id,
  u.username AS author_username,
  u.display_name AS author_display_name,
  u.profile_picture_url AS author_profile_picture_url,
  COUNT(DISTINCT l.user_id) AS like_count,
  COUNT(DISTINCT c.id) AS comment_count,
  MAX(CASE WHEN ul.user_id IS NULL THEN 0 ELSE 1 END) AS liked_by_me
`;

const mapPost = (row, viewerId) => ({
  id: Number(row.id),
  title: row.title,
  content: row.content,
  lane: row.lane || DEFAULT_POST_LANE,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  likeCount: Number(row.like_count),
  commentCount: Number(row.comment_count),
  likedByMe: Boolean(Number(row.liked_by_me)),
  canEdit: Number(row.author_id) === Number(viewerId),
  author: {
    id: Number(row.author_id),
    username: row.author_username,
    displayName: row.author_display_name,
    profilePictureUrl: row.author_profile_picture_url
  }
});

export const getUserProfile = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  const viewerId = req.user?.id || 0;

  const [profiles] = await db.query(
    `SELECT
      u.id,
      u.username,
      u.display_name,
      u.bio,
      u.profile_picture_url,
      u.created_at,
      (SELECT COUNT(*) FROM followers f WHERE f.following_id = u.id) AS followers_count,
      (SELECT COUNT(*) FROM followers f WHERE f.follower_id = u.id) AS following_count,
      (SELECT COUNT(*) FROM posts p WHERE p.user_id = u.id) AS post_count
    FROM users u
    WHERE u.id = ?`,
    [userId]
  );

  if (!profiles.length) {
    throw new ApiError(404, 'User not found');
  }

  let isFollowing = false;
  if (viewerId && viewerId !== userId) {
    const [follows] = await db.query(
      `SELECT 1
       FROM followers
       WHERE follower_id = ? AND following_id = ?
       LIMIT 1`,
      [viewerId, userId]
    );

    isFollowing = follows.length > 0;
  }

  const profile = profiles[0];
  return sendSuccess(res, {
    data: {
      user: {
        id: Number(profile.id),
        username: profile.username,
        displayName: profile.display_name,
        bio: profile.bio,
        profilePictureUrl: profile.profile_picture_url,
        createdAt: profile.created_at,
        followersCount: Number(profile.followers_count),
        followingCount: Number(profile.following_count),
        postCount: Number(profile.post_count),
        isFollowing
      }
    }
  });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const fields = [];
  const values = [];

  if (req.body.displayName !== undefined) {
    fields.push('display_name = ?');
    values.push(req.body.displayName.trim());
  }

  if (req.body.bio !== undefined) {
    fields.push('bio = ?');
    values.push(req.body.bio.trim() || null);
  }

  if (req.body.profilePictureUrl !== undefined) {
    fields.push('profile_picture_url = ?');
    values.push(req.body.profilePictureUrl.trim() || null);
  }

  if (!fields.length) {
    throw new ApiError(400, 'No profile fields supplied');
  }

  values.push(req.user.id);
  await db.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);

  const [users] = await db.query(
    `SELECT id, username, email, display_name, bio, profile_picture_url, created_at
     FROM users
     WHERE id = ?`,
    [req.user.id]
  );

  return sendSuccess(res, {
    message: 'Profile updated',
    data: { user: { ...mapBasicUser(users[0]), email: users[0].email } }
  });
});

export const followUser = asyncHandler(async (req, res) => {
  const targetUserId = Number(req.params.id);
  const currentUserId = Number(req.user.id);

  if (targetUserId === currentUserId) {
    throw new ApiError(400, 'You cannot follow yourself');
  }

  const [targets] = await db.query('SELECT id FROM users WHERE id = ?', [targetUserId]);
  if (!targets.length) {
    throw new ApiError(404, 'User not found');
  }

  await db.query(
    `INSERT IGNORE INTO followers (follower_id, following_id)
     VALUES (?, ?)`,
    [currentUserId, targetUserId]
  );

  return sendSuccess(res, {
    message: 'User followed'
  });
});

export const unfollowUser = asyncHandler(async (req, res) => {
  const targetUserId = Number(req.params.id);
  const currentUserId = Number(req.user.id);

  await db.query(
    `DELETE FROM followers
     WHERE follower_id = ? AND following_id = ?`,
    [currentUserId, targetUserId]
  );

  return sendSuccess(res, {
    message: 'User unfollowed'
  });
});

export const getFollowers = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  const { page, limit, offset } = parsePagination(req.query, 15);

  const [followers] = await db.query(
    `SELECT u.id, u.username, u.display_name, u.bio, u.profile_picture_url, u.created_at
     FROM followers f
     INNER JOIN users u ON u.id = f.follower_id
     WHERE f.following_id = ?
     ORDER BY f.created_at DESC
     LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  );

  const [counts] = await db.query(
    'SELECT COUNT(*) AS total FROM followers WHERE following_id = ?',
    [userId]
  );

  const total = Number(counts[0].total);
  return sendSuccess(res, {
    data: { users: followers.map(mapBasicUser) },
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1)
    }
  });
});

export const getFollowing = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  const { page, limit, offset } = parsePagination(req.query, 15);

  const [following] = await db.query(
    `SELECT u.id, u.username, u.display_name, u.bio, u.profile_picture_url, u.created_at
     FROM followers f
     INNER JOIN users u ON u.id = f.following_id
     WHERE f.follower_id = ?
     ORDER BY f.created_at DESC
     LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  );

  const [counts] = await db.query(
    'SELECT COUNT(*) AS total FROM followers WHERE follower_id = ?',
    [userId]
  );

  const total = Number(counts[0].total);
  return sendSuccess(res, {
    data: { users: following.map(mapBasicUser) },
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1)
    }
  });
});

export const searchUsers = asyncHandler(async (req, res) => {
  const query = (req.query.q || '').trim();
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 20);

  if (!query) {
    return sendSuccess(res, { data: { users: [] } });
  }

  const likeQuery = `%${query}%`;
  const [users] = await db.query(
    `SELECT id, username, display_name, bio, profile_picture_url, created_at
     FROM users
     WHERE username LIKE ? OR display_name LIKE ?
     ORDER BY username ASC
     LIMIT ?`,
    [likeQuery, likeQuery, limit]
  );

  return sendSuccess(res, {
    data: {
      users: users.map(mapBasicUser)
    }
  });
});

export const getUserPosts = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  const viewerId = req.user?.id || 0;
  const { page, limit, offset } = parsePagination(req.query);

  const [users] = await db.query('SELECT id FROM users WHERE id = ?', [userId]);
  if (!users.length) {
    throw new ApiError(404, 'User not found');
  }

  const [rows] = await db.query(
    `SELECT ${POST_SELECT_FIELDS}
     FROM posts p
     INNER JOIN users u ON u.id = p.user_id
     LEFT JOIN likes l ON l.post_id = p.id
     LEFT JOIN comments c ON c.post_id = p.id
     LEFT JOIN likes ul ON ul.post_id = p.id AND ul.user_id = ?
     WHERE p.user_id = ?
     GROUP BY p.id
     ORDER BY p.created_at DESC
     LIMIT ? OFFSET ?`,
    [viewerId, userId, limit, offset]
  );

  const [countRows] = await db.query(
    'SELECT COUNT(*) AS total FROM posts WHERE user_id = ?',
    [userId]
  );

  const total = Number(countRows[0].total);
  return sendSuccess(res, {
    data: { posts: rows.map((row) => mapPost(row, viewerId)) },
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1)
    }
  });
});
