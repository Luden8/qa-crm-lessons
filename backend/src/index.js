const env = require('./config/env');
const db = require('./config/db');
const { createApp } = require('./app');
const logger = require('./lib/logger');

async function waitForDb(maxAttempts = 30, delayMs = 1000) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await db.raw('SELECT 1');
      logger.log(`БД доступна (попытка ${attempt})`);
      return;
    } catch (e) {
      logger.warn(`Жду БД... попытка ${attempt}/${maxAttempts} (${e.code || e.message})`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw new Error('БД недоступна после ' + maxAttempts + ' попыток');
}

async function main() {
  await waitForDb();

  logger.log('Запускаю миграции...');
  const [, log] = await db.migrate.latest();
  if (log.length === 0) {
    logger.log('Миграций для применения нет');
  } else {
    logger.log(`Применено миграций: ${log.length}`);
  }

  logger.log('Запускаю seed...');
  await db.seed.run();
  logger.log('Seed готов');

  const app = createApp();
  app.listen(env.PORT, () => {
    logger.log(`Server listening on :${env.PORT}`);
    logger.log(`Frontend URL: ${env.FRONTEND_URL}`);
    logger.log(`CORS origin: ${env.CORS_ORIGIN}`);
  });
}

main().catch((err) => {
  logger.error('Fatal startup error:', err);
  process.exit(1);
});
