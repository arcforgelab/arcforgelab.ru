// Fallback for static hosts. Prefer a server-side host redirect.
if (['arcforgelab.com', 'www.arcforgelab.com', 'www.arcforgelab.ru'].includes(location.hostname)) {
  location.replace('https://arcforgelab.ru' + location.pathname + location.search + location.hash)
}
