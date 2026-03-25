import { Router } from 'express';
import { body, param, query } from 'express-validator';
import {
  followUser,
  getFollowers,
  getFollowing,
  getUserPosts,
  getUserProfile,
  searchUsers,
  unfollowUser,
  updateMyProfile
} from '../controllers/usersController.js';
import { authRequired, optionalAuth } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';

const router = Router();

router.get(
  '/search',
  [
    query('q').optional().trim(),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 20 })
      .withMessage('Limit must be between 1 and 20')
  ],
  validateRequest,
  searchUsers
);

router.put(
  '/me',
  authRequired,
  [
    body('displayName')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Display name must be 1 to 100 characters'),
    body('bio')
      .optional({ values: 'falsy' })
      .trim()
      .isLength({ max: 1000 })
      .withMessage('Bio can be at most 1000 characters'),
    body('profilePictureUrl')
      .optional({ values: 'falsy' })
      .trim()
      .isURL()
      .withMessage('Profile picture must be a valid URL')
  ],
  validateRequest,
  updateMyProfile
);

router.post(
  '/:id/follow',
  authRequired,
  [param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer')],
  validateRequest,
  followUser
);

router.delete(
  '/:id/follow',
  authRequired,
  [param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer')],
  validateRequest,
  unfollowUser
);

router.get(
  '/:id/followers',
  optionalAuth,
  [
    param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50')
  ],
  validateRequest,
  getFollowers
);

router.get(
  '/:id/following',
  optionalAuth,
  [
    param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50')
  ],
  validateRequest,
  getFollowing
);

router.get(
  '/:id/posts',
  optionalAuth,
  [
    param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer'),
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage('Limit must be between 1 and 50')
  ],
  validateRequest,
  getUserPosts
);

router.get(
  '/:id',
  optionalAuth,
  [param('id').isInt({ min: 1 }).withMessage('User ID must be a positive integer')],
  validateRequest,
  getUserProfile
);

export default router;
