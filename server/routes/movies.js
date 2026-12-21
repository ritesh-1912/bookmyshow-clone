const express = require('express');
const axios = require('axios');

const router = express.Router();

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

/**
 * Reads the TMDB API key from environment variables.
 * Supports the legacy TMDB_REACT_API_KEY while moving to TMDB_API_KEY.
 */
function getTmdbApiKey() {
  return process.env.TMDB_API_KEY || process.env.TMDB_REACT_API_KEY;
}

/**
 * Validates that a movie ID route parameter is a positive integer
 * before embedding it into a TMDB request URL.
 */
function isValidMovieId(id) {
  return /^[1-9][0-9]{0,9}$/.test(id);
}

/**
 * Creates an Express route handler that proxies GET requests to TMDB.
 * Keeping this in one helper avoids repeating key checks and error handling.
 */
function proxyTmdb(buildPath) {
  return async (req, res, next) => {
    const apiKey = getTmdbApiKey();

    if (!apiKey) {
      return res.status(500).json({
        error: 'Movie service unavailable.',
      });
    }

    // Validate :id whenever the route uses a movie ID parameter
    if (req.params.id && !isValidMovieId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid movie ID.' });
    }

    try {
      const data = await cachedMovie(buildPath(req), apiKey);
      res.set('Cache-Control', 'private, max-age=300').json(data);
    } catch (error) {
      const status = error.response?.status;
      if (status === 404) return res.status(404).json({ error: 'Movie not found.' });
      return res.status(status === 429 ? 429 : 502).json({ error: 'Movie service unavailable.' });
    }
  };
}

const cache = new Map();
const pending = new Map();
async function cachedMovie(path, apiKey) {
  const hit = cache.get(path);
  if (hit?.until > Date.now()) return hit.data;
  if (pending.has(path)) return pending.get(path);
  if (pending.size >= 12) throw new Error('Busy');
  const request = axios.get(TMDB_BASE_URL + path, {
    params: { api_key: apiKey }, timeout: 10000, maxRedirects: 0,
    maxContentLength: 2 * 1024 * 1024,
  }).then(({data}) => {
    const minutes = path === '/movie/popular' ? 15 :
      path.endsWith('/credits') ? 1440 : /^\/movie\/\d+$/.test(path) ? 360 : 60;
    cache.delete(path);
    if (cache.size >= 96) cache.delete(cache.keys().next().value);
    cache.set(path, {data, until: Date.now() + minutes * 60_000});
    return data;
  }).finally(() => pending.delete(path));
  pending.set(path, request);
  return request;
}

// Movie list endpoints used by the Home page
router.get('/popular', proxyTmdb(() => '/movie/popular'));
router.get('/top-rated', proxyTmdb(() => '/movie/top_rated'));
router.get('/upcoming', proxyTmdb(() => '/movie/upcoming'));

// Movie detail endpoints used by the Movie page
router.get('/:id', proxyTmdb((req) => `/movie/${req.params.id}`));
router.get('/:id/credits', proxyTmdb((req) => `/movie/${req.params.id}/credits`));
router.get('/:id/similar', proxyTmdb((req) => `/movie/${req.params.id}/similar`));
router.get('/:id/recommendations', proxyTmdb((req) => `/movie/${req.params.id}/recommendations`));

module.exports = router;
