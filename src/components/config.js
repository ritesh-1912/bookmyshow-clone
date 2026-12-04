import axios from 'axios';

// Trim any trailing slash so joined endpoint paths stay clean
const API_URL = (process.env.REACT_APP_API_URL || '').replace(/\/+$/, '');

// Public TMDB fallback key used only if the backend URL is not configured or unreachable
const TMDB_API_KEY = process.env.REACT_APP_TMDB_API_KEY || '35ad386f358b34b66d6755c73259354e';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

/**
 * Fetches movie data from the Render backend when REACT_APP_API_URL is set.
 * Falls back to TMDB directly if the backend env var is missing or unreachable
 * so the frontend stays usable during cold starts or local UI-only runs.
 */
export async function fetchMovieData(backendPath, tmdbPath) {
  if (API_URL) {
    try {
      const response = await axios.get(`${API_URL}${backendPath}`, { timeout: 10000 });
      return response.data;
    } catch (error) {
      console.warn(`Backend request failed for ${backendPath}, falling back to TMDB:`, error.message);
    }
  }

  const fallbackResponse = await axios.get(`${TMDB_BASE_URL}${tmdbPath}`, {
    params: { api_key: TMDB_API_KEY },
  });
  return fallbackResponse.data;
}

export default API_URL;
