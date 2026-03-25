import { Router } from 'express';
import { body, param, query } from 'express-validator';
import {
  addComment,
  createPost,
  deleteComment,
  deletePost,
  getComments,
  getExplorePosts,
  getFeedPosts,
  getPostById,
  likePost,
  unlikePost,
  updatePost
} from '../controllers/postsController.js';
import { POST_LANES } from '../constants/postLanes.js';
import { authRequired, optionalAuth } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';

const router = Router();

const paginationValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50')
];

router.get('/explore', optionalAuth, paginationValidation, validateRequest, getExplorePosts);
router.get('/feed', authRequired, paginationValidation, validateRequest, getFeedPosts);

router.post(
  '/',
  authRequired,
  [
    body('title')
      .trim()
      .isLength({ min: 1, max: 160 })
      .withMessage('Title must be between 1 and 160 characters'),
    body('content')
      .trim()
      .isLength({ min: 1, max: 20000 })
      .withMessage('Content must be between 1 and 20,000 characters'),
    body('lane').isIn(POST_LANES).withMessage('Lane must be poem, story, or lyrics')
  ],
  validateRequest,
  createPost
);

router.delete(
  '/comments/:commentId',
  authRequired,
  [param('commentId').isInt({ min: 1 }).withMessage('Comment ID must be a positive integer')],
  validateRequest,
  deleteComment
);

router.get(
  '/:id/comments',
  optionalAuth,
  [
    param('id').isInt({ min: 1 }).withMessage('Post ID must be a positive integer'),
    ...paginationValidation
  ],
  validateRequest,
  getComments
);

router.post(
  '/:id/comments',
  authRequired,
  [
    param('id').isInt({ min: 1 }).withMessage('Post ID must be a positive integer'),
    body('content')
      .trim()
      .isLength({ min: 1, max: 2000 })
      .withMessage('Comment must be between 1 and 2000 characters')
  ],
  validateRequest,
  addComment
);

router.post(
  '/:id/like',
  authRequired,
  [param('id').isInt({ min: 1 }).withMessage('Post ID must be a positive integer')],
  validateRequest,
  likePost
);

router.delete(
  '/:id/like',
  authRequired,
  [param('id').isInt({ min: 1 }).withMessage('Post ID must be a positive integer')],
  validateRequest,
  unlikePost
);

router.get(
  '/:id',
  optionalAuth,
  [param('id').isInt({ min: 1 }).withMessage('Post ID must be a positive integer')],
  validateRequest,
  getPostById
);

router.put(
  '/:id',
  authRequired,
  [
    param('id').isInt({ min: 1 }).withMessage('Post ID must be a positive integer'),
    body('title')
      .optional()
      .trim()
      .isLength({ min: 1, max: 160 })
      .withMessage('Title must be between 1 and 160 characters'),
    body('content')
      .optional()
      .trim()
      .isLength({ min: 1, max: 20000 })
      .withMessage('Content must be between 1 and 20,000 characters'),
    body('lane')
      .optional()
      .isIn(POST_LANES)
      .withMessage('Lane must be poem, story, or lyrics')
  ],
  validateRequest,
  updatePost
);

router.delete(
  '/:id',
  authRequired,
  [param('id').isInt({ min: 1 }).withMessage('Post ID must be a positive integer')],
  validateRequest,
  deletePost
);

export default router;
