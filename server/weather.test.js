const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const axios = require('axios');
const http = require('node:http');
const app = require('./index');
let server, base;
const original = process.env.OPENWEATHER_API_KEY;
before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});
after(() => {
  if (original === undefined) delete process.env.OPENWEATHER_API_KEY;
  else process.env.OPENWEATHER_API_KEY = original;
  server.close();
});
test('serves the dashboard and validates requests without an API key', async () => {
  delete process.env.OPENWEATHER_API_KEY;
  assert.match(await (await fetch(base)).text(), /Toggle temperature units/);
  assert.equal((await fetch(base + '/api/health')).status, 200);
  assert.equal((await fetch(base + '/api/geocoding?q=')).status, 400);
  assert.equal((await fetch(base + '/api/weather/current?lat=99&lon=-79')).status, 400);
  assert.equal((await fetch(base + '/api/weather/current?q=Toronto')).status, 503);
});
test('a repeated query is served from cache with a single provider call', async (t) => {
  process.env.OPENWEATHER_API_KEY = 'fixture';
  const call = t.mock.method(axios, 'get', async (url, options) => {
    assert.equal(options.params.q, 'A & B');
    assert.equal(options.params.units, 'metric');
    return { data: { name: 'A & B' } };
  });
  for (let i = 0; i < 2; i++) {
    const r = await fetch(base + '/api/weather/current?q=A%20%26%20B');
    assert.deepEqual(await r.json(), { name: 'A & B' });
  }
  assert.equal(call.mock.callCount(), 1);
});
test('rate limits are not cached', async (t) => {
  process.env.OPENWEATHER_API_KEY = 'fixture';
  const call = t.mock.method(axios, 'get', async () => {
    throw { response: { status: 429 } };
  });
  for (let i = 0; i < 2; i++)
    assert.equal((await fetch(base + '/api/weather/forecast?q=Waterloo')).status, 429);
  assert.equal(call.mock.callCount(), 2);
});
