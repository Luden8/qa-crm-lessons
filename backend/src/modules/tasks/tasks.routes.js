const express = require('express');
const { authMiddleware } = require('../../middleware/auth');
const { requireRole } = require('../../middleware/requireRole');
const { validate } = require('../../middleware/validate');
const ctrl = require('./tasks.controller');
const { createTaskSchema, updateTaskSchema, listQuerySchema } = require('./tasks.schemas');

const router = express.Router();

router.use(authMiddleware);

router.get('/', validate(listQuerySchema, 'query'), ctrl.list);
router.get('/:id', ctrl.getById);
router.post('/', requireRole('admin', 'manager'), validate(createTaskSchema), ctrl.create);
router.patch('/:id', validate(updateTaskSchema), ctrl.update);
router.delete('/:id', requireRole('admin', 'manager'), ctrl.remove);

module.exports = router;
