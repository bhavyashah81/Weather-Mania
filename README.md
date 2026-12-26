# Weather Mania

Look up a city or use your location to check current conditions, a five-day outlook and three-hour forecast intervals for the next day. The Celsius or Fahrenheit preference stays in your browser.

![Weather Mania showing Waterloo with example weather data](docs/preview.png)

_The screenshot uses sample weather data._

## Start the dashboard

1. Use Node.js 22 or newer and run `npm ci --prefix server`.
2. Copy `server/.env.example` to `server/.env` and set your own [OpenWeather API key](https://openweathermap.org/api).
3. Run `npm start`, open [127.0.0.1:8000](http://127.0.0.1:8000) and search for Waterloo. Switch units, then reload to check your preference.

## How it works

The [dashboard](server/public/index.html) asks Express for coordinates, current conditions and forecast data. The server validates inputs and caches successful responses for ten minutes. It also provides an air pollution endpoint. See [setup notes](SETUP.md) for the optional React client.

## Tests

Run `node --test server/weather.test.js` after installing the server dependencies. The tests use sample responses to verify input validation, missing configuration, cache hits and provider rate limits. The [workflow](.github/workflows/ci.yml) also exercises the React search form.
