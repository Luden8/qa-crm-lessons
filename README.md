# QA CRM — учебный стенд для тестировщика

Простая CRM-система для тренировки ручного и автоматизированного тестирования: аутентификация, восстановление пароля через email, RBAC, CRUD задач и пользователей. Поднимается одной командой Docker.

## Стек

- **Backend**: Node.js + Express + PostgreSQL + Knex (миграции/сид) + JWT + nodemailer
- **Frontend**: React + Vite, без UI-библиотек, чистый CSS
- **БД**: PostgreSQL 16
- **Почта**: MailHog (перехватывает SMTP, web-UI для просмотра писем)
- **Запуск**: docker-compose, 4 сервиса (db, mailhog, backend, frontend)

## Быстрый старт

Требования: установленный Docker (с плагином `docker compose`).

```bash
docker compose up --build
```

Дождитесь в логах `backend` сообщения вида:

```
[qa-crm] Server listening on :4000
```

Затем откройте **http://localhost:5173** — вас перенаправит на страницу логина.

Для запуска в фоне: `docker compose up --build -d`.
Чтобы посмотреть логи: `docker compose logs -f backend`.

## Порты и сервисы

| Сервис          | URL / Порт                    | Описание                                    |
| --------------- | ----------------------------- | ------------------------------------------- |
| Frontend (SPA)  | http://localhost:5173         | React-приложение                            |
| Backend API     | http://localhost:4000/api     | REST API (`/api/health` для проверки)       |
| MailHog Web UI  | http://localhost:8025         | Просмотр писем (восстановление пароля)      |
| MailHog SMTP    | localhost:1025                | SMTP-перехват для бэкенда                   |
| PostgreSQL      | localhost:5432                | user `qa`, password `qa`, database `qa_crm` |

## Учётки после первого запуска

| Логин                    | Пароль       | Роль       |
| ------------------------ | ------------ | ---------- |
| `admin`                  | `admin123`   | admin      |
| `manager@example.com`    | `manager123` | manager    |
| `executor@example.com`   | `executor123`| executor   |

Логиниться можно как по username, так и по email. Демо-юзеры (manager/executor) создаются если `SEED_DEMO_USERS=true` в `docker-compose.yml` (по умолчанию).

## Роли и права

| Действие                                          | admin | manager | executor             |
| ------------------------------------------------- | ----- | ------- | -------------------- |
| Просмотр задач и пользователей                    | ✅    | ✅      | ✅                   |
| Создание / удаление задач                         | ✅    | ✅      | ❌                   |
| Редактирование любой задачи целиком               | ✅    | ✅      | ❌                   |
| Редактирование `status` своей задачи              | ✅    | ✅      | ✅ (только своей)    |
| Создание пользователей и смена ролей              | ✅    | ❌      | ❌                   |
| Удаление пользователей                            | ✅    | ❌      | ❌                   |

При попытке нарушить ограничение API отвечает `403 FORBIDDEN`.

## Сценарии для тренировки

1. **Регистрация и вход** — `/register`, затем `/login`.
2. **Восстановление пароля** — `/forgot-password` → MailHog (http://localhost:8025) → ссылка из письма → `/reset-password?token=...`.
3. **Управление пользователями (admin)** — создать, поменять роль, удалить.
4. **CRUD задач (manager/admin)** — создать, поменять статус, переназначить исполнителя, удалить.
5. **Проверка RBAC** — войти исполнителем, убедиться что недоступны: создание задач, редактирование чужих задач, управление пользователями. Попробовать через DevTools напрямую дёрнуть `PATCH /api/tasks/:id` с лишними полями — должна быть ошибка `403`.
6. **Фильтры и поиск** — `/tasks` (по статусу/приоритету/исполнителю/тексту), `/users` (по роли/тексту).
7. **Валидация форм** — пустые поля, короткий пароль, неправильный email, занятый username.

## Сброс БД

Полный сброс (удаляет volume с данными):

```bash
docker compose down -v
docker compose up --build
```

Альтернатива — прогнать миграции/сид заново без удаления volume:

```bash
docker compose exec backend npm run migrate:rollback
docker compose exec backend npm run migrate
docker compose exec backend npm run seed
```

## Полезные команды

```bash
# Просмотр логов
docker compose logs -f backend
docker compose logs -f frontend

# Перезапуск только бэка после правок
docker compose restart backend

# Зайти в Postgres
docker compose exec db psql -U qa -d qa_crm

# Health-check API
curl http://localhost:4000/api/health

# Проверка авторизации через curl
curl -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"login":"admin","password":"admin123"}'
```

## REST API — краткая шпаргалка

Базовый префикс: `/api`. Защищённые ручки требуют `Authorization: Bearer <jwt>`.

### Auth

| Метод | Путь                       | Описание                              |
| ----- | -------------------------- | ------------------------------------- |
| POST  | `/auth/register`           | Регистрация (всегда роль `executor`)  |
| POST  | `/auth/login`              | `{ login, password }` → JWT           |
| GET   | `/auth/me`                 | Текущий пользователь                  |
| POST  | `/auth/forgot-password`    | `{ email }` → письмо в MailHog        |
| POST  | `/auth/reset-password`     | `{ token, password }`                 |
| POST  | `/auth/logout`             | Заглушка (токен удаляется на клиенте) |

### Users

| Метод  | Путь                    | Доступ                  |
| ------ | ----------------------- | ----------------------- |
| GET    | `/users?role=&search=`  | любой аутентифицированный |
| GET    | `/users/:id`            | любой аутентифицированный |
| POST   | `/users`                | admin                   |
| PATCH  | `/users/:id`            | admin или сам пользователь |
| PATCH  | `/users/:id/role`       | admin                   |
| DELETE | `/users/:id`            | admin (не себя)         |

### Tasks

| Метод  | Путь                                          | Доступ                                    |
| ------ | --------------------------------------------- | ----------------------------------------- |
| GET    | `/tasks?status=&priority=&assignee_id=&search=` | любой аутентифицированный                 |
| GET    | `/tasks/:id`                                  | любой аутентифицированный                 |
| POST   | `/tasks`                                      | admin / manager                           |
| PATCH  | `/tasks/:id`                                  | admin / manager; executor — только свой `status` |
| DELETE | `/tasks/:id`                                  | admin / manager                           |

### Формат ошибок

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Ошибка валидации", "details": { ... } } }
```

Типичные коды: `AUTH_REQUIRED`, `AUTH_INVALID`, `FORBIDDEN`, `VALIDATION_ERROR`, `USER_EXISTS`, `USER_NOT_FOUND`, `TASK_NOT_FOUND`, `TOKEN_INVALID`, `TOKEN_USED`, `TOKEN_EXPIRED`, `LAST_ADMIN`, `SELF_DELETE`, `INTERNAL_ERROR`.

## Стабильные `data-testid` (для Cypress/Playwright)

Все интерактивные элементы помечены через реестр в `frontend/src/utils/testIds.js`. Ниже — основные.

**Auth**: `login-form`, `login-email`, `login-password`, `login-submit`, `login-error`; аналогично `register-*`, `forgot-*`, `reset-*`.
**Шапка**: `nav-tasks`, `nav-users`, `nav-user-menu`, `nav-logout`.
**Задачи**: `tasks-create-button`, `tasks-filter-status`, `tasks-filter-priority`, `tasks-filter-assignee`, `tasks-search`, `tasks-row-{id}`, `tasks-row-{id}-title`, `tasks-row-{id}-status`. Форма: `task-form`, `task-title`, `task-description`, `task-status`, `task-priority`, `task-assignee`, `task-submit`, `task-delete`.
**Пользователи**: `users-filter-role`, `users-search`, `users-create-button`, `users-row-{id}`, `users-row-{id}-role`. Форма: `user-form`, `user-email`, `user-username`, `user-fullname`, `user-password`, `user-role`, `user-submit`, `user-role-edit`, `user-assigned-tasks`, `user-delete`.
**Toast**: `toast-success`, `toast-error`.

### Пример Playwright

```js
import { test, expect } from '@playwright/test';

test('admin can log in', async ({ page }) => {
  await page.goto('http://localhost:5173/login');
  await page.getByTestId('login-email').fill('admin');
  await page.getByTestId('login-password').fill('admin123');
  await page.getByTestId('login-submit').click();
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(page.getByTestId('nav-user-menu')).toContainText('Админ');
});
```

### Пример Cypress

```js
it('admin can log in', () => {
  cy.visit('/login');
  cy.get('[data-testid=login-email]').type('admin');
  cy.get('[data-testid=login-password]').type('admin123');
  cy.get('[data-testid=login-submit]').click();
  cy.url().should('match', /\/tasks$/);
});
```

## Сознательные упрощения

Этот проект учебный, поэтому ряд решений сделан в пользу прозрачности и простоты, а не «как в проде»:

- **JWT хранится в `localStorage`** и передаётся в `Authorization: Bearer` (а не в `httpOnly` cookie). Так тестировщик легко видит токен в DevTools / Postman / curl.
- **Креды admin вшиты** в `docker-compose.yml` (`ADMIN_USERNAME`, `ADMIN_PASSWORD`). В реальном проекте — секреты из vault.
- **MailHog без авторизации**, SMTP открыт. Это нормально для локального стенда.
- **Роли — поле `users.role` с CHECK-ограничением**, а не отдельная таблица с many-to-many. Достаточно для трёх фиксированных ролей.
- **`VITE_API_URL` встраивается на build-time** Vite. Чтобы поменять — пересобрать фронт: `docker compose build frontend`.
- В таблице `password_reset_tokens` хранится `sha256` от токена, а сам токен уходит только в письмо — реалистичный паттерн.

## Структура проекта

```
qa-lessons/
├── docker-compose.yml          # 4 сервиса: db, mailhog, backend, frontend
├── .env.example                # пример env
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   ├── knexfile.js
│   └── src/
│       ├── index.js            # wait-for-DB → migrate → seed → listen
│       ├── app.js              # express, middleware, /api routes
│       ├── routes.js           # /health + подключение модулей
│       ├── config/{env.js, db.js}
│       ├── db/
│       │   ├── migrations/     # users, tasks, password_reset_tokens
│       │   └── seeds/          # admin + demo-юзеры + demo-задачи
│       ├── middleware/         # auth, requireRole, validate, errorHandler
│       ├── lib/                # jwt, password (bcrypt), mailer, logger
│       └── modules/
│           ├── auth/           # routes + controller + service + zod-схемы
│           ├── users/
│           └── tasks/
└── frontend/
    ├── Dockerfile              # multi-stage: node-builder → nginx
    ├── nginx.conf              # SPA-fallback на index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── App.jsx             # роутер, защищённые роуты
        ├── main.jsx
        ├── api/                # axios client + auth/users/tasks
        ├── auth/               # AuthContext, ProtectedRoute, useAuth
        ├── components/         # Layout, Toast, RoleBadge, StatusBadge
        ├── pages/              # Login, Register, Forgot, Reset, Tasks, Users + Detail
        ├── styles/global.css
        └── utils/              # testIds, format
```
