(() => {
  const read = () => {
    const meta = window.__doodleMeta();
    const title = document.querySelector('[data-uia="video-title"]')?.textContent ||
      document.querySelector('.video-title h4')?.textContent || meta.title.replace(/ - Netflix.*$/i, '');
    const episode = document.querySelector('[data-uia="video-title"] span')?.textContent ||
      document.querySelector('.video-title span')?.textContent || '';
    if (title && location.pathname.includes('/watch/')) {
      window.__doodleSaveWatch({ ...meta, service: 'Netflix', title, episode });
    }
  };
  setInterval(read, 15000);
  document.addEventListener('pause', read, true);
  setTimeout(read, 4000);
})();
