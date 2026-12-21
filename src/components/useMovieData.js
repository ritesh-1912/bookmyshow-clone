import { useEffect, useState } from 'react';
import { fetchMovieData } from './config';

export function useMovieData(path) {
  const [result, setResult] = useState({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!path) return;
    let active = true;
    fetchMovieData(path).then(
      data => { if (active) setResult({path, data}); },
      () => { if (active) setResult({path, error: true}); },
    );
    return () => { active = false; };
  }, [path, attempt]);
  function retry() {
    setResult({});
    setAttempt(n => n + 1);
  }
  return result.path === path ? {...result, retry} : {loading: Boolean(path)};
}
