export function initFilm() {
  const dialog = document.querySelector<HTMLDialogElement>('.cinema')!;
  const teaser = document.querySelector<HTMLElement>('[data-teaser]')!;
  const film = dialog.querySelector('video')!;
  const open = document.querySelector<HTMLAnchorElement>('[data-watch]')!;
  const replay = dialog.querySelector<HTMLButtonElement>('[data-replay]')!;
  const cc = dialog.querySelector('select')!;
  const status = dialog.querySelector<HTMLElement>('[role=status]')!;
  const original = status.textContent;
  const cn = document.documentElement.lang === 'zh-CN';
  let visible = false;
  const sync = () => teaser.classList.toggle('at-rest', !visible || document.hidden || dialog.open);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(teaser);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) film.pause();
    sync();
  });
  document.addEventListener('motionchange', sync);

  window.addEventListener('pageshow', sync);
  // Render active VTT cues below the chart while inline. Native full-screen video
  // needs a showing track because the rest of the dialog leaves the screen.
  const strip = dialog.querySelector<HTMLElement>('[data-dialogue]')!;
  const [primary, secondary] = strip.querySelectorAll('span');
  let native = false;
  const showCues = () => {
    const current = Array.from(film.textTracks).find((t) => t.language === cc.value);
    const cue = current?.activeCues?.[0] as VTTCue | undefined;
    const [first = '', second = ''] = (cue?.text ?? '').split('\n');
    primary.textContent = first;
    primary.lang = cc.value === 'en' ? 'en' : 'zh-CN';
    secondary.textContent = second;
    secondary.lang = 'en';
    strip.hidden = native || cc.value === 'off';
  };
  const captions = () => {
    for (const track of Array.from(film.textTracks)) {
      const mode = track.language === cc.value ? (native ? 'showing' : 'hidden') : 'disabled';
      if (track.mode !== mode) track.mode = mode;
    }
    showCues();
  };
  cc.addEventListener('change', captions);
  film.querySelectorAll('track').forEach((el) => {
    el.track.addEventListener('cuechange', showCues);
    el.addEventListener('load', showCues);
  });
  film.textTracks.addEventListener('change', () => {
    const active = Array.from(film.textTracks).find((t) => t.mode === 'showing');
    if (active && active.language !== cc.value) cc.value = active.language;
    if (active && !native) captions();
  });
  const fullscreen = (open: boolean) => {
    native = open;
    captions();
  };
  document.addEventListener('fullscreenchange', () => fullscreen(document.fullscreenElement === film));
  film.addEventListener('webkitbeginfullscreen', () => fullscreen(true));
  film.addEventListener('webkitendfullscreen', () => fullscreen(false));
  film.addEventListener('enterpictureinpicture', () => fullscreen(true));
  film.addEventListener('leavepictureinpicture', () => fullscreen(false));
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
    const requested = cc.value;
    if (!film.src || film.error) {
      film.querySelectorAll('track').forEach((track) => (track.src = track.dataset.file!));
      film.src = open.href;
    } else film.currentTime = 0;
    cc.value = requested;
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
    teaser.classList.add('at-rest');
  });
}
