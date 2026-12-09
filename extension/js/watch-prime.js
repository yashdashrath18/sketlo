(() => {
  const read = () => {
    const meta = window.__doodleMeta();
    const title = document.querySelector('h1')?.textContent ||
      document.querySelector('[data-automation-id="title"]')?.textContent ||
      meta.title.replace(/Watch .*? \| Prime Video.*$/i, '').replace(/^Watch\s+/i, '');
    const episode = document.querySelector('[data-automation-id="episode-title"]')?.textContent ||
      document.querySelector('.atvwebplayersdk-episodetitle-text')?.textContent || '';
    if (title && document.querySelector('video')) {
      window.__doodleSaveWatch({ ...meta, service: 'Prime Video', title, episode });
    }
  };
  setInterval(read, 15000);
  document.addEventListener('pause', read, true);
  setTimeout(read, 4000);
})();
