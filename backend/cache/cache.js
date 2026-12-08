const NodeCache = require('node-cache');

// One shared in-memory cache, entries live 60 seconds
const cache = new NodeCache({ stdTTL: 60 });
const DOCTORS_KEY = 'doctors:all';

module.exports = { cache, DOCTORS_KEY };
