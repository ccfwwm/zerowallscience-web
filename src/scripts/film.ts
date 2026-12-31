export function initFilm() {
  const dialog = document.querySelector<HTMLDialogElement>('.cinema')!;
  const teaser = document.querySelector<HTMLVideoElement>('[data-teaser]')!;
  const film = dialog.querySelector('video')!;
  const open = document.querySelector<HTMLAnchorElement>('[data-watch]')!;
  const replay = dialog.querySelector<HTMLButtonElement>('[data-replay]')!;
  const cc = dialog.querySelector('select')!;
  const status = dialog.querySelector<HTMLElement>('[role=status]')!;
  const original = status.textContent;
  const cn = document.documentElement.lang === 'zh-CN';
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const saver = (navigator as Navigator & { connection?: { saveData: boolean } }).connection?.saveData;
  let visible = false,
    blocked = false;
  const narrow = matchMedia('(max-width:760px)');
  const sync = () => {
    if (
      !visible ||
      document.hidden ||
      dialog.open ||
      blocked ||
      saver ||
      reduced.matches ||
      document.documentElement.classList.contains('motion-paused')
    ) {
      teaser.pause();
      return;
    }
    if (!teaser.src) {
      teaser.muted = true;
      teaser.src = (narrow.matches ? teaser.dataset.narrow : teaser.dataset.wide)!;
    }
    void teaser.play().catch((error) => {
      if (error.name !== 'AbortError') blocked = true;
    });
  };
  narrow.addEventListener('change', () => {
    if (!teaser.src) return;
    teaser.classList.remove('ready');
    teaser.removeAttribute('src');
    teaser.load();
    sync();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(teaser);
  teaser.addEventListener('playing', () => teaser.classList.add('ready'));
  teaser.addEventListener('error', () => {
    blocked = true;
    teaser.classList.remove('ready');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) film.pause();
    sync();
  });
  document.addEventListener('motionchange', sync);
  reduced.addEventListener('change', sync);
  window.addEventListener('pageshow', sync);
  const captions = () => {
    for (const track of Array.from(film.textTracks))
      track.mode = track.language === cc.value ? 'showing' : 'disabled';
  };
  cc.addEventListener('change', captions);
  film.textTracks.addEventListener('change', () => {
    cc.value = Array.from(film.textTracks).find((track) => track.mode === 'showing')?.language || 'off';
  });
  const fail = () => {
    if (!dialog.open) return;
    status.textContent = cn
      ? '影片加载失败，可重试或浏览案例。'
      : 'Unable to load film. Retry or browse examples.';
    replay.textContent = cn ? '重试' : 'Retry';
    replay.hidden = false;
  };
  const start = () => {
    replay.hidden = true;
    status.textContent = original;
    if (!film.src || film.error) {
      film.querySelectorAll('track').forEach((track) => (track.src = track.dataset.file!));
      film.src = open.href;
    } else film.currentTime = 0;
    captions();
    void film.play().catch((error) => {
      if (error.name !== 'AbortError') fail();
    });
  };
  open.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
    event.preventDefault();
    if (dialog.open) return;
    dialog.showModal();
    sync();
    start();
    dialog.querySelector<HTMLButtonElement>('[data-close]')!.focus({ preventScroll: true });
  });
  film.addEventListener('error', fail);
  film.addEventListener('ended', () => {
    replay.hidden = false;
    replay.textContent = cn ? '重新播放' : 'Replay';
  });
  film.addEventListener('playing', () => {
    replay.hidden = true;
    status.textContent = original;
  });
  replay.addEventListener('click', start);
  const close = () => {
    film.pause();
    if (dialog.open) dialog.close();
  };
  dialog.addEventListener('cancel', () => film.pause());
  dialog.querySelector('[data-close]')!.addEventListener('click', close);
  dialog.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    film.pause();
    if (document.activeElement === document.body) open.focus({ preventScroll: true });
    film.removeAttribute('src');
    film.load();
    sync();
  });
  window.addEventListener('pagehide', () => {
    close();
    teaser.pause();
  });
}
