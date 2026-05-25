exports.up = async function (knex) {
  await knex.raw(`
    CREATE OR REPLACE FUNCTION set_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);

  await knex.schema.createTable('users', (t) => {
    t.increments('id').primary();
    t.string('email', 255).notNullable().unique();
    t.string('username', 50).notNullable().unique();
    t.string('full_name', 120);
    t.string('password_hash', 255).notNullable();
    t.string('role', 20).notNullable().defaultTo('executor');
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
  await knex.raw(`
    ALTER TABLE users
    ADD CONSTRAINT users_role_check CHECK (role IN ('admin','manager','executor'));
  `);
  await knex.raw(`CREATE INDEX users_role_idx ON users(role);`);
  await knex.raw(`
    CREATE TRIGGER users_set_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  `);

  await knex.schema.createTable('tasks', (t) => {
    t.increments('id').primary();
    t.string('title', 200).notNullable();
    t.text('description');
    t.string('status', 20).notNullable().defaultTo('new');
    t.string('priority', 10).notNullable().defaultTo('medium');
    t.integer('assignee_id').references('id').inTable('users').onDelete('SET NULL');
    t.integer('created_by').notNullable().references('id').inTable('users').onDelete('RESTRICT');
    t.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
  await knex.raw(`
    ALTER TABLE tasks
    ADD CONSTRAINT tasks_status_check CHECK (status IN ('new','in_progress','review','done'));
  `);
  await knex.raw(`
    ALTER TABLE tasks
    ADD CONSTRAINT tasks_priority_check CHECK (priority IN ('low','medium','high'));
  `);
  await knex.raw(`CREATE INDEX tasks_assignee_idx ON tasks(assignee_id);`);
  await knex.raw(`CREATE INDEX tasks_status_idx ON tasks(status);`);
  await knex.raw(`CREATE INDEX tasks_created_by_idx ON tasks(created_by);`);
  await knex.raw(`
    CREATE TRIGGER tasks_set_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
  `);
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('tasks');
  await knex.schema.dropTableIfExists('users');
  await knex.raw('DROP FUNCTION IF EXISTS set_updated_at();');
};
