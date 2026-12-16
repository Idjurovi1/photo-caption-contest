const NodeCache = require('node-cache');

// Lokalni cache za slike: 5 minuta, provjera isteka svake minute.
module.exports = new NodeCache({ stdTTL: 300, checkperiod: 60 });
