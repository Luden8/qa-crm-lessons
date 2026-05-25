const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const ctrl = require('./users.controller');
const { createUserSchema, updateUserSchema, updateRoleSchema, listQuerySchema } = require('./users.schemas');

const router = express.Router();

router.use(authMiddleware);

router.get('/', validate(listQuerySchema, 'query'), ctrl.list);
router.get('/:id', ctrl.getById);
router.post('/', requireRole('admin'), validate(createUserSchema), ctrl.create);
router.patch('/:id', validate(updateUserSchema), ctrl.update);
router.patch('/:id/role', requireRole('admin'), validate(updateRoleSchema), ctrl.changeRole);
router.delete('/:id', requireRole('admin'), ctrl.remove);

module.exports = router;
