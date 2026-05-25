const log = (...args) => console.log('[qa-crm]', ...args);
const warn = (...args) => console.warn('[qa-crm]', ...args);
const error = (...args) => console.error('[qa-crm]', ...args);

module.exports = { log, warn, error };
