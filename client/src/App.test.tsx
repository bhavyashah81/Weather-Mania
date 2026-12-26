import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

const originalFetch = global.fetch;
afterEach(() => {
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});

test('renders weather and reports an unknown city after search', async () => {
  global.fetch = jest
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        name: 'Waterloo',
        main: { temp: 17, feels_like: 16, humidity: 65, pressure: 1000 },
        weather: [{ main: 'Clear', description: 'clear sky' }],
        wind: { speed: 3 },
        visibility: 8000,
      }),
    })
    .mockResolvedValueOnce({ ok: true, json: async () => [] });
  render(<App />);
  expect(await screen.findByText(/Waterloo/)).toBeInTheDocument();
  const input = screen.getByPlaceholderText('Search for a city...');
  fireEvent.change(input, { target: { value: 'Unknown City' } });
  fireEvent.submit(input.closest('form')!);
  expect(await screen.findByText(/Location not found/)).toBeInTheDocument();
});
