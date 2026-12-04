const express = require('express');
const axios = require('axios');

const router = express.Router();

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

/**
 * Reads the TMDB API key from environment variables.
 * Supports both TMDB_REACT_API_KEY (used in .env.example) and TMDB_API_KEY.
 */
function getTmdbApiKey() {
  return process.env.TMDB_REACT_API_KEY || process.env.TMDB_API_KEY;
}

/**
 * Validates that a movie ID route parameter is a positive integer
 * before embedding it into a TMDB request URL.
 */
function isValidMovieId(id) {
  return /^\d+$/.test(id);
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
        error: 'TMDB API key is not configured on the server (set TMDB_REACT_API_KEY).',
      });
    }

    // Validate :id whenever the route uses a movie ID parameter
    if (req.params.id && !isValidMovieId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid movie ID.' });
    }

    try {
      const tmdbPath = buildPath(req);
      const response = await axios.get(`${TMDB_BASE_URL}${tmdbPath}`, {
        params: { api_key: apiKey },
        timeout: 10000,
      });

      return res.json(response.data);
    } catch (error) {
      // Forward TMDB HTTP status codes (e.g., 404 for unknown movie IDs) when present
      if (error.response) {
        return res.status(error.response.status).json({
          error: error.response.data?.status_message || 'TMDB request failed.',
        });
      }

      return next(error);
    }
  };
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
