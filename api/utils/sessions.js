// What a signed-in user may do, kept in Redis for the other services to read.
const { createClient } = require('redis');
const { permissionsFor } = require('./permissions');

// the lifetime of the token
const TTL_SECONDS = 12 * 60 * 60;

// shortcut: one connection per write, keep a shared client if sign-ins get frequent
async function withRedis(command) {
  const client = createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    // fail the request instead of waiting for Redis to come back
    socket: { connectTimeout: 2000, reconnectStrategy: false },
  });
  client.on('error', (err) => sails.log.error('Redis:', err.message));
  await client.connect();
  try {
    return await command(client);
  } finally {
    client.destroy();
  }
}

// tests replace this with an in-memory one
const store = {
  set: (key, value, ttl) => withRedis((client) => client.set(key, value, { EX: ttl })),
  del: (key) => withRedis((client) => client.del(key)),
};

const keyFor = (userId) => `auth::${userId}`;

module.exports = {
  store,
  keyFor,
  save: (user) => store.set(keyFor(user.id), JSON.stringify({
    'user_id': String(user.id),
    role: user.role || 'Guest',
    permissions: permissionsFor(user.role),
  }), TTL_SECONDS),
  remove: (userId) => store.del(keyFor(userId)),
};
