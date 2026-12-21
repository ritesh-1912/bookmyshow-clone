const placeholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='300'%3E%3Crect width='100%25' height='100%25' fill='%23ddd'/%3E%3C/svg%3E";
export function movieImage(path, size) {
  return path ? 'https://image.tmdb.org/t/p/' + size + path : placeholder;
}
