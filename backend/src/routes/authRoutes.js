import { Router } from 'express';
import { body } from 'express-validator';
import { getCurrentUser, login, logout, register } from '../controllers/authController.js';
import { authRequired } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';

const router = Router();

router.post(
  '/register',
  [
    body('username')
      .trim()
      .isLength({ min: 3, max: 30 })
      .withMessage('Username must be between 3 and 30 characters')
      .matches(/^[a-zA-Z0-9_]+$/)
      .withMessage('Username can only include letters, numbers, and underscores'),
    body('email').trim().isEmail().withMessage('A valid email is required'),
    body('password')
      .isLength({ min: 8, max: 72 })
      .withMessage('Password must be between 8 and 72 characters'),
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
  register
);

router.post(
  '/login',
  [
    body('identifier').trim().notEmpty().withMessage('Email or username is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  validateRequest,
  login
);

router.post('/logout', logout);
router.get('/me', authRequired, getCurrentUser);

export default router;
