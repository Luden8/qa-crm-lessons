const { z } = require('zod');

const STATUSES = ['new', 'in_progress', 'review', 'done'];
const PRIORITIES = ['low', 'medium', 'high'];

const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(5000).optional().nullable(),
  status: z.enum(STATUSES).default('new'),
  priority: z.enum(PRIORITIES).default('medium'),
  assignee_id: z.number().int().positive().optional().nullable(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(5000).optional().nullable(),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  assignee_id: z.number().int().positive().optional().nullable(),
});

const listQuerySchema = z.object({
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  assignee_id: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
});

module.exports = { createTaskSchema, updateTaskSchema, listQuerySchema, STATUSES, PRIORITIES };
