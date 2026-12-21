import axios from 'axios';
import API_URL, { fetchMovieData } from './config';

jest.mock('axios', () => ({get: jest.fn()}));

test('reads use a separate origin, share inflight results and expire', async () => {
  const clock = jest.spyOn(Date, 'now').mockReturnValue(100);
  axios.get.mockResolvedValue({data: {results: []}});
  const path = '/api/movies/popular';
  expect(API_URL).not.toBe(window.location.origin);
  await Promise.all([fetchMovieData(path), fetchMovieData(path)]);
  await fetchMovieData(path);
  expect(axios.get).toHaveBeenCalledTimes(1);
  expect(axios.get).toHaveBeenCalledWith(API_URL + path, expect.any(Object));
  clock.mockReturnValue(301000);
  await fetchMovieData(path);
  expect(axios.get).toHaveBeenCalledTimes(2);
  clock.mockRestore();
});

test('errors allow manual retry without direct TMDB fallback', async () => {
  const path = '/api/movies/42';
  axios.get.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({data: {id: 42}});
  await expect(fetchMovieData(path)).rejects.toThrow('offline');
  expect(axios.get).toHaveBeenCalledTimes(1);
  await expect(fetchMovieData(path)).resolves.toEqual({id: 42});
});
