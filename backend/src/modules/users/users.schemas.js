const { z } = require('zod');

const ROLES = ['admin', 'manager', 'executor'];

const createUserSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_.-]+$/),
  full_name: z.string().max(120).optional().nullable(),
  password: z.string().min(6).max(100),
  role: z.enum(ROLES).default('executor'),
});

const updateUserSchema = z.object({
  email: z.string().email().optional(),
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_.-]+$/).optional(),
  full_name: z.string().max(120).optional().nullable(),
});

const updateRoleSchema = z.object({
  role: z.enum(ROLES),
});

const listQuerySchema = z.object({
  role: z.enum(ROLES).optional(),
  search: z.string().optional(),
});

module.exports = { createUserSchema, updateUserSchema, updateRoleSchema, listQuerySchema, ROLES };
