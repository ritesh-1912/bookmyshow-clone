import axios from 'axios';

const origin = process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'development' ? 'http://localhost:5000' :
    'https://bookmyshow-clone-sjlg.onrender.com');

const url = new URL(origin);
const local = ['localhost', '127.0.0.1'].includes(url.hostname);
if ((!local && url.protocol !== 'https:') || url.origin === window.location.origin ||
    url.pathname !== '/' || url.search || url.hash || url.username || url.password) {
  throw new Error('Set REACT_APP_API_URL to the separate backend origin.');
}
export default url.origin;

// Share concurrent requests (including StrictMode mounts) and cache successful reads.
const movies = new Map();
export function fetchMovieData(path) {
  const prior = movies.get(path);
  if (prior && prior.expires > Date.now()) return prior.promise;
  if (movies.size >= 64) movies.delete(movies.keys().next().value);
  const entry = { expires: Date.now() + 5 * 60_000 };
  entry.promise = axios.get(url.origin + path, { timeout: 60000 })
    .then(({ data }) => data)
    .catch(error => {
      if (movies.get(path) === entry) movies.delete(path);
      throw error;
    });
  movies.set(path, entry);
  return entry.promise;
}
