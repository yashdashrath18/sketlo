(() => {
  if (window.__doodleTabWatch) return;
  window.__doodleTabWatch = true;
  const clean = value => String(value || '').replace(/\s+/g, ' ').trim();
  window.__doodleSaveWatch = async item => {
    try {
      const enabled = await chrome.storage.local.get('doodletab-watch-enabled');
      if (enabled['doodletab-watch-enabled'] === false) return;
      const data = await chrome.storage.local.get('doodletab-watch');
      const list = Array.isArray(data['doodletab-watch']) ? data['doodletab-watch'] : [];
      const next = [{ ...item, title: clean(item.title), episode: clean(item.episode), updated: Date.now() },
        ...list.filter(old => old.url !== item.url)].slice(0, 30);
      await chrome.storage.local.set({ 'doodletab-watch': next });
    } catch {}
  };
  window.__doodleVideoProgress = () => {
    const video = document.querySelector('video');
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return 0;
    return Math.round((video.currentTime / video.duration) * 100);
  };
  window.__doodleMeta = () => ({
    title: document.querySelector('meta[property="og:title"]')?.content || document.title,
    poster: document.querySelector('meta[property="og:image"]')?.content || '',
    url: location.href,
    progress: window.__doodleVideoProgress()
  });
})();
