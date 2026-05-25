const { z } = require('zod');

const registerSchema = z.object({
  email: z.string().email('Неверный email'),
  username: z.string().min(3).max(50).regex(/^[a-zA-Z0-9_.-]+$/, 'Разрешены латиница, цифры, _.-'),
  full_name: z.string().max(120).optional(),
  password: z.string().min(6, 'Минимум 6 символов').max(100),
});

const loginSchema = z.object({
  login: z.string().min(1, 'Введите email или username'),
  password: z.string().min(1, 'Введите пароль'),
});

const forgotSchema = z.object({
  email: z.string().email('Неверный email'),
});

const resetSchema = z.object({
  token: z.string().min(16, 'Невалидный токен'),
  password: z.string().min(6, 'Минимум 6 символов').max(100),
});

module.exports = { registerSchema, loginSchema, forgotSchema, resetSchema };
