const express = require('express');
const ctrl = require('./auth.controller');
const { authMiddleware } = require('../../middleware/auth');
const { validate } = require('../../middleware/validate');
const { registerSchema, loginSchema, forgotSchema, resetSchema } = require('./auth.schemas');

const router = express.Router();

router.post('/register', validate(registerSchema), ctrl.register);
router.post('/login', validate(loginSchema), ctrl.login);
router.get('/me', authMiddleware, ctrl.me);
router.post('/forgot-password', validate(forgotSchema), ctrl.forgotPassword);
router.post('/reset-password', validate(resetSchema), ctrl.resetPassword);
router.post('/logout', ctrl.logout);

module.exports = router;
