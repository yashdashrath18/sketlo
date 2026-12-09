(() => {
  const read = () => {
    const meta = window.__doodleMeta();
    const title = document.querySelector('h1')?.textContent ||
      document.querySelector('[data-testid="title"]')?.textContent ||
      meta.title.replace(/Watch .*? Online.*$/i, '').replace(/^Watch\s+/i, '');
    const episode = document.querySelector('[data-testid="episode-title"]')?.textContent ||
      document.querySelector('.episode-title')?.textContent || '';
    if (title && document.querySelector('video')) {
      window.__doodleSaveWatch({ ...meta, service: 'JioHotstar', title, episode });
    }
  };
  setInterval(read, 15000);
  document.addEventListener('pause', read, true);
  setTimeout(read, 4000);
})();
