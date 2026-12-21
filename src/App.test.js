import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { TextEncoder } from 'util';
import axios from 'axios';
import MovieProvider from './Context/Movie.Context';

jest.mock('axios', () => ({get: jest.fn(), post: jest.fn()}));
global.TextEncoder = TextEncoder;
global.IS_REACT_ACT_ENVIRONMENT = true;
window.matchMedia = () => ({matches: false, addListener() {}, removeListener() {}});
const {MemoryRouter, Link} = require('react-router-dom');
const App = require('./App').default;

test('browse movies and return home without reloading the same lists', async () => {
  const movie = {id: 7, title: 'Demo', original_title: 'Demo', overview: 'Example synopsis'};
  axios.get.mockImplementation(async url => ({
    data: url.endsWith('/7') ? movie : {results: [movie], cast: []},
  }));
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    await act(async () => root.render(
      <React.StrictMode><MemoryRouter><MovieProvider><Link to="/">Home</Link><App /></MovieProvider></MemoryRouter></React.StrictMode>
    ));
    expect(axios.get).toHaveBeenCalledTimes(3);
    expect(host.textContent).toContain('Recommended Movies');
    expect(host.querySelector('img[alt="Hero Banner"]').src).not.toContain('originalhttps');
    await act(async () => host.querySelector('a[href="/movie/7"]').click());
    expect(host.textContent).toContain(movie.overview);
    expect(axios.get).toHaveBeenCalledTimes(7);
    expect(document.querySelector('script[src*="razorpay"]')).toBeNull();
    await act(async () => host.querySelector('a[href="/"]').click());
    expect(host.textContent).toContain('Recommended Movies');
    expect(axios.get).toHaveBeenCalledTimes(7);
  } finally {
    await act(async () => root.unmount());
    host.remove();
  }
});
