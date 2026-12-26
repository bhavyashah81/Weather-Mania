# Running Weather Mania

Use Node.js 22 or newer. From the root of this repository, run `npm ci --prefix server`. Create a local `server/.env` from [the example](server/.env.example), set `OPENWEATHER_API_KEY` and run `npm start`. The Express server serves the complete HTML dashboard at [127.0.0.1:8000](http://127.0.0.1:8000).

The separate React client is optional. Run `npm ci --prefix client` and `npm --prefix client start` in another terminal. Set `REACT_APP_API_URL` if you changed the API port. The Python experiment is independent of both interfaces.
