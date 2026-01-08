'use strict';
const axios = require('axios');
const crypto = require('crypto');

// Simple in-memory DB for example purposes. 
// Use MongoDB for production.
const db = {};

const anonymizeIp = (ip) => {
  return crypto.createHash('sha256').update(ip).digest('hex');
};

module.exports = function (app) {
  app.route('/api/stock-prices').get(async (req, res) => {
    const { stock, like } = req.query;
    const ip = anonymizeIp(req.ip);

    const getStockData = async (symbol) => {
      try {
        const response = await axios.get(`https://stock-price-checker-proxy.freecodecamp.rocks/v1/stock/${symbol}/quote`);
        const { symbol: s, latestPrice: price } = response.data;

        if (!db[s]) db[s] = new Set();
        if (like === 'true') db[s].add(ip);

        return { stock: s, price, likes: db[s].size };
      } catch (err) {
        return { stock: symbol, price: 0, likes: 0 };
      }
    };

    if (Array.isArray(stock)) {
      const s1 = await getStockData(stock[0]);
      const s2 = await getStockData(stock[1]);

      res.json({
        stockData: [
          { stock: s1.stock, price: s1.price, rel_likes: s1.likes - s2.likes },
          { stock: s2.stock, price: s2.price, rel_likes: s2.likes - s1.likes }
        ]
      });
    } else {
      const data = await getStockData(stock);
      res.json({ stockData: data });
    }
  });
};