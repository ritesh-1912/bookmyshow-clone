// Static samples using the artwork from the original hero carousel.
const movies = [
  {
    id: 822119, title: 'Captain America: Brave New World', runtime: 118,
    poster_path: '/z0ujnXounP4yq637zyLBiZThF7Y.jpg',
    backdrop_path: '/rw9fSaQ4jkm4tDwn5qIXWBRmNEs.jpg',
    overview: 'Sam Wilson takes on a new international crisis as Captain America.',
    genre: 'Action', actor: 'Anthony Mackie', character: 'Sam Wilson',
  },
  {
    id: 986056, title: 'Thunderbolts*', runtime: 127,
    poster_path: '/hQYEA4Ty1RlxsToWMYLE2RzSc0N.jpg',
    backdrop_path: '/fS3OVEfYkW1BNRydu1GZrfdbqvu.jpg',
    overview: 'A group of unlikely allies must work together to escape a deadly trap.',
    genre: 'Action', actor: 'Florence Pugh', character: 'Yelena Belova',
  },
  {
    id: 872585, title: 'Oppenheimer', runtime: 180,
    poster_path: '/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    backdrop_path: '/nb3xI8XI3w4pMVZ38VijbsyBqP4.jpg',
    overview: 'A physicist leads the Manhattan Project and faces the consequences of his work.',
    genre: 'Drama', actor: 'Cillian Murphy', character: 'J. Robert Oppenheimer',
  },
  {
    id: 533535, title: 'Deadpool & Wolverine', runtime: 128,
    poster_path: '/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
    backdrop_path: '/by8z9Fe8y7p4jo2YlW2SZDnptyT.jpg',
    overview: 'Wade Wilson recruits a reluctant Wolverine to help save his world.',
    genre: 'Action', actor: 'Ryan Reynolds', character: 'Wade Wilson',
  },
].map(movie => ({...movie, original_title: movie.title, genres: [{name: movie.genre}], demo: true}));

module.exports = function demoMovie(path) {
  const [, , category, section] = path.split('/');
  if (category === 'popular') return {demo: true, results: movies};
  if (category === 'top_rated') return {demo: true, results: movies.slice().reverse()};
  if (category === 'upcoming') return {demo: true, results: movies.slice(2).concat(movies.slice(0, 2))};
  const movie = movies.find(item => item.id === Number(category));
  if (!movie) return null;
  if (!section) return movie;
  if (section === 'credits') {
    return {cast: [{credit_id: movie.id, original_name: movie.actor, character: movie.character}]};
  }
  const others = movies.filter(item => item !== movie);
  return {results: section === 'similar' ? others.reverse() : others};
};
