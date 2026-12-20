const crypto = require('crypto');

// Generate a per-process ephemeral secret only when JWT_SECRET is omitted from .env
const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

function getJwtSecret() {
  return process.env.JWT_SECRET || runtimeFallbackSecret;
}

module.exports = { getJwtSecret };
