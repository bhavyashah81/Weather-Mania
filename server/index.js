const express = require('express');
const cors = require('cors');
const axios = require('axios');
const NodeCache = require('node-cache');
const helmet = require('helmet');
const compression = require('compression');
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const port = process.env.PORT || 8000;

// Cache for 10 minutes
const cache = new NodeCache({ stdTTL: 600 });

// Middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https:'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", 'http://localhost:8000'],
        fontSrc: ["'self'", 'https:'],
      },
    },
  }),
);
app.use(compression());
app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Requests and credentials stay on the server. Cache only successful responses.
function weatherRoute(endpoint, kind) {
  return async (req, res) => {
    const { lat, lon, q } = req.query;
    const args = {};
    const coordinate = (v, limit) =>
      typeof v === 'string' &&
      v.trim() &&
      Number.isFinite(Number(v)) &&
      Math.abs(Number(v)) <= limit;
    if (kind !== 'city' && coordinate(lat, 90) && coordinate(lon, 180)) {
      args.lat = Number(lat);
      args.lon = Number(lon);
    } else if (kind !== 'point' && typeof q === 'string' && q.trim() && q.length <= 120) {
      args.q = q.trim();
    } else {
      return res.status(400).json({ error: 'Enter a city or valid coordinates.' });
    }
    if (kind === 'city') args.limit = 5;
    if (kind === 'weather') args.units = 'metric';

    const cacheKey = endpoint + JSON.stringify(args);
    const cached = cache.get(cacheKey);
    if (cached !== undefined) return res.json(cached);
    const appid = process.env.OPENWEATHER_API_KEY;
    if (!appid)
      return res.status(503).json({ error: 'Configure OPENWEATHER_API_KEY in server/.env.' });

    try {
      const response = await axios.get('https://api.openweathermap.org/' + endpoint, {
        params: { ...args, appid },
        timeout: 8000,
      });
      cache.set(cacheKey, response.data);
      return res.json(response.data);
    } catch (error) {
      const code = error.response?.status;
      if (code === 404) return res.status(404).json({ error: 'Location not found.' });
      return res.status(code === 429 ? 429 : 502).json({ error: 'Weather provider unavailable.' });
    }
  };
}

app.get('/api/weather/current', weatherRoute('data/2.5/weather', 'weather'));
app.get('/api/weather/forecast', weatherRoute('data/2.5/forecast', 'weather'));
app.get('/api/geocoding', weatherRoute('geo/1.0/direct', 'city'));
app.get('/api/weather/pollution', weatherRoute('data/2.5/air_pollution', 'point'));
app.get('/api/health', (req, res) =>
  res.json({ status: 'OK', timestamp: new Date().toISOString() }),
);
app.get('/api/cache/stats', (req, res) => res.json(cache.getStats()));

if (require.main === module) {
  app.listen(port, '127.0.0.1', () => console.log(`Weather Mania at http://127.0.0.1:${port}`));
}
module.exports = app;
