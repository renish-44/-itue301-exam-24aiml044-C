const NodeCache = require('node-cache');

/**
 * Shared in-memory cache instance with a 60-second default TTL.
 * Used to cache read-heavy endpoints such as GET /api/v1/doctors.
 */
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
