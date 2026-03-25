import db from '../config/db.js';
import { DEFAULT_POST_LANE, isValidPostLane } from '../constants/postLanes.js';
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

const mapPost = (row, viewerId = 0) => ({
  id: Number(row.id),
  title: row.title,
  content: row.content,
  lane: row.lane || DEFAULT_POST_LANE,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  likeCount: Number(row.like_count),
  commentCount: Number(row.comment_count),
  likedByMe: Boolean(Number(row.liked_by_me)),
  canEdit: Number(viewerId) === Number(row.author_id),
  author: {
    id: Number(row.author_id),
    username: row.author_username,
    displayName: row.author_display_name,
    profilePictureUrl: row.author_profile_picture_url
  }
});

const getPostWithViewer = async (postId, viewerId = 0) => {
  const [rows] = await db.query(
    `SELECT ${POST_SELECT_FIELDS}
     FROM posts p
     INNER JOIN users u ON u.id = p.user_id
     LEFT JOIN likes l ON l.post_id = p.id
     LEFT JOIN comments c ON c.post_id = p.id
     LEFT JOIN likes ul ON ul.post_id = p.id AND ul.user_id = ?
     WHERE p.id = ?
     GROUP BY p.id`,
    [viewerId, postId]
  );

  return rows.length ? mapPost(rows[0], viewerId) : null;
};

const ensurePostOwner = async (postId, userId) => {
  const [rows] = await db.query('SELECT user_id FROM posts WHERE id = ?', [postId]);

  if (!rows.length) {
    throw new ApiError(404, 'Post not found');
  }

  if (Number(rows[0].user_id) !== Number(userId)) {
    throw new ApiError(403, 'You can only modify your own posts');
  }
};

export const createPost = asyncHandler(async (req, res) => {
  const title = req.body.title.trim();
  const content = req.body.content.trim();
  const lane = isValidPostLane(req.body.lane) ? req.body.lane : DEFAULT_POST_LANE;

  const [insertResult] = await db.query(
    `INSERT INTO posts (user_id, title, content, lane)
     VALUES (?, ?, ?, ?)`,
    [req.user.id, title, content, lane]
  );

  const createdPost = await getPostWithViewer(insertResult.insertId, req.user.id);

  return sendSuccess(res, {
    status: 201,
    message: 'Post created',
    data: { post: createdPost }
  });
});

export const updatePost = asyncHandler(async (req, res) => {
  const postId = Number(req.params.id);
  await ensurePostOwner(postId, req.user.id);

  const fields = [];
  const values = [];

  if (req.body.title !== undefined) {
    fields.push('title = ?');
    values.push(req.body.title.trim());
  }

  if (req.body.content !== undefined) {
    fields.push('content = ?');
    values.push(req.body.content.trim());
  }

  if (req.body.lane !== undefined) {
    fields.push('lane = ?');
    values.push(req.body.lane);
  }

  if (!fields.length) {
    throw new ApiError(400, 'No post fields supplied');
  }

  values.push(postId);
  await db.query(`UPDATE posts SET ${fields.join(', ')} WHERE id = ?`, values);

  const updatedPost = await getPostWithViewer(postId, req.user.id);

  return sendSuccess(res, {
    message: 'Post updated',
    data: { post: updatedPost }
  });
});

export const deletePost = asyncHandler(async (req, res) => {
  const postId = Number(req.params.id);
  await ensurePostOwner(postId, req.user.id);

  await db.query('DELETE FROM posts WHERE id = ?', [postId]);

  return sendSuccess(res, {
    message: 'Post deleted'
  });
});

export const getPostById = asyncHandler(async (req, res) => {
  const postId = Number(req.params.id);
  const viewerId = req.user?.id || 0;
  const post = await getPostWithViewer(postId, viewerId);

  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  return sendSuccess(res, {
    data: { post }
  });
});

export const getFeedPosts = asyncHandler(async (req, res) => {
  const userId = Number(req.user.id);
  const { page, limit, offset } = parsePagination(req.query);

  const [rows] = await db.query(
    `SELECT ${POST_SELECT_FIELDS}
     FROM posts p
     INNER JOIN users u ON u.id = p.user_id
     LEFT JOIN likes l ON l.post_id = p.id
     LEFT JOIN comments c ON c.post_id = p.id
     LEFT JOIN likes ul ON ul.post_id = p.id AND ul.user_id = ?
     WHERE p.user_id = ?
       OR p.user_id IN (SELECT following_id FROM followers WHERE follower_id = ?)
     GROUP BY p.id
     ORDER BY p.created_at DESC
     LIMIT ? OFFSET ?`,
    [userId, userId, userId, limit, offset]
  );

  const [countRows] = await db.query(
    `SELECT COUNT(*) AS total
     FROM posts p
     WHERE p.user_id = ?
       OR p.user_id IN (SELECT following_id FROM followers WHERE follower_id = ?)`,
    [userId, userId]
  );

  const total = Number(countRows[0].total);
  return sendSuccess(res, {
    data: { posts: rows.map((row) => mapPost(row, userId)) },
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1)
    }
  });
});

export const getExplorePosts = asyncHandler(async (req, res) => {
  const viewerId = req.user?.id || 0;
  const { page, limit, offset } = parsePagination(req.query);

  const [rows] = await db.query(
    `SELECT ${POST_SELECT_FIELDS}
     FROM posts p
     INNER JOIN users u ON u.id = p.user_id
     LEFT JOIN likes l ON l.post_id = p.id
     LEFT JOIN comments c ON c.post_id = p.id
     LEFT JOIN likes ul ON ul.post_id = p.id AND ul.user_id = ?
     GROUP BY p.id
     ORDER BY p.created_at DESC
     LIMIT ? OFFSET ?`,
    [viewerId, limit, offset]
  );

  const [countRows] = await db.query('SELECT COUNT(*) AS total FROM posts');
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

export const likePost = asyncHandler(async (req, res) => {
  const postId = Number(req.params.id);

  const [posts] = await db.query('SELECT id FROM posts WHERE id = ?', [postId]);
  if (!posts.length) {
    throw new ApiError(404, 'Post not found');
  }

  await db.query(
    `INSERT IGNORE INTO likes (user_id, post_id)
     VALUES (?, ?)`,
    [req.user.id, postId]
  );

  const [countRows] = await db.query(
    'SELECT COUNT(*) AS like_count FROM likes WHERE post_id = ?',
    [postId]
  );

  return sendSuccess(res, {
    message: 'Post liked',
    data: {
      postId,
      likeCount: Number(countRows[0].like_count),
      likedByMe: true
    }
  });
});

export const unlikePost = asyncHandler(async (req, res) => {
  const postId = Number(req.params.id);

  await db.query(
    `DELETE FROM likes
     WHERE user_id = ? AND post_id = ?`,
    [req.user.id, postId]
  );

  const [countRows] = await db.query(
    'SELECT COUNT(*) AS like_count FROM likes WHERE post_id = ?',
    [postId]
  );

  return sendSuccess(res, {
    message: 'Post unliked',
    data: {
      postId,
      likeCount: Number(countRows[0].like_count),
      likedByMe: false
    }
  });
});

export const getComments = asyncHandler(async (req, res) => {
  const postId = Number(req.params.id);
  const viewerId = req.user?.id || 0;
  const { page, limit, offset } = parsePagination(req.query, 20);

  const [postRows] = await db.query('SELECT id FROM posts WHERE id = ?', [postId]);
  if (!postRows.length) {
    throw new ApiError(404, 'Post not found');
  }

  const [rows] = await db.query(
    `SELECT
      c.id,
      c.content,
      c.created_at,
      c.updated_at,
      u.id AS author_id,
      u.username AS author_username,
      u.display_name AS author_display_name,
      u.profile_picture_url AS author_profile_picture_url,
      CASE WHEN c.user_id = ? OR p.user_id = ? THEN 1 ELSE 0 END AS can_delete
     FROM comments c
     INNER JOIN users u ON u.id = c.user_id
     INNER JOIN posts p ON p.id = c.post_id
     WHERE c.post_id = ?
     ORDER BY c.created_at ASC
     LIMIT ? OFFSET ?`,
    [viewerId, viewerId, postId, limit, offset]
  );

  const [countRows] = await db.query(
    'SELECT COUNT(*) AS total FROM comments WHERE post_id = ?',
    [postId]
  );

  const total = Number(countRows[0].total);
  return sendSuccess(res, {
    data: {
      comments: rows.map((row) => ({
        id: Number(row.id),
        content: row.content,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        canDelete: Boolean(Number(row.can_delete)),
        author: {
          id: Number(row.author_id),
          username: row.author_username,
          displayName: row.author_display_name,
          profilePictureUrl: row.author_profile_picture_url
        }
      }))
    },
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1)
    }
  });
});

export const addComment = asyncHandler(async (req, res) => {
  const postId = Number(req.params.id);
  const content = req.body.content.trim();

  const [posts] = await db.query('SELECT id FROM posts WHERE id = ?', [postId]);
  if (!posts.length) {
    throw new ApiError(404, 'Post not found');
  }

  const [insertResult] = await db.query(
    `INSERT INTO comments (post_id, user_id, content)
     VALUES (?, ?, ?)`,
    [postId, req.user.id, content]
  );

  const [rows] = await db.query(
    `SELECT
      c.id,
      c.content,
      c.created_at,
      c.updated_at,
      u.id AS author_id,
      u.username AS author_username,
      u.display_name AS author_display_name,
      u.profile_picture_url AS author_profile_picture_url
     FROM comments c
     INNER JOIN users u ON u.id = c.user_id
     WHERE c.id = ?`,
    [insertResult.insertId]
  );

  const row = rows[0];
  return sendSuccess(res, {
    status: 201,
    message: 'Comment added',
    data: {
      comment: {
        id: Number(row.id),
        content: row.content,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        canDelete: true,
        author: {
          id: Number(row.author_id),
          username: row.author_username,
          displayName: row.author_display_name,
          profilePictureUrl: row.author_profile_picture_url
        }
      }
    }
  });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const commentId = Number(req.params.commentId);
  const userId = Number(req.user.id);

  const [rows] = await db.query(
    `SELECT
      c.id,
      c.user_id AS comment_owner_id,
      p.user_id AS post_owner_id
     FROM comments c
     INNER JOIN posts p ON p.id = c.post_id
     WHERE c.id = ?`,
    [commentId]
  );

  if (!rows.length) {
    throw new ApiError(404, 'Comment not found');
  }

  const comment = rows[0];
  const canDelete =
    Number(comment.comment_owner_id) === userId || Number(comment.post_owner_id) === userId;

  if (!canDelete) {
    throw new ApiError(403, 'You cannot delete this comment');
  }

  await db.query('DELETE FROM comments WHERE id = ?', [commentId]);

  return sendSuccess(res, {
    message: 'Comment deleted'
  });
});
