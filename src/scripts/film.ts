export function initFilm() {
  const dialog = document.querySelector<HTMLDialogElement>('.cinema')!;
  const open = document.querySelector<HTMLAnchorElement>('[data-watch]')!;
  const video = dialog.querySelector('video')!;
  const close = dialog.querySelector<HTMLButtonElement>('[data-close]')!;
  const retry = dialog.querySelector<HTMLButtonElement>('[data-replay]')!;
  const tracks = [...video.querySelectorAll('track')];
  let selected = 'mul';
  let idle = 0;
  const activity = () => {
    clearTimeout(idle);
    dialog.classList.remove('quiet');
    if (!video.paused && dialog.open) idle = window.setTimeout(() => dialog.classList.add('quiet'), 2100);
  };
  const fail = () => {
    if (dialog.open) {
      retry.hidden = false;
      activity();
    }
  };
  const play = () => {
    retry.hidden = true;
    for (const el of tracks) {
      if (!el.hasAttribute('src')) el.src = el.dataset.file!;
    }
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const compact = matchMedia('(max-width: 700px)').matches || connection?.saveData;
    video.src = compact && open.dataset.mobile ? open.dataset.mobile : open.href;
    for (const el of tracks) el.track.mode = el.srclang === selected ? 'showing' : 'disabled';
    void video.play().catch((error) => {
      if (error.name !== 'AbortError') fail();
    });
  };
  open.addEventListener('click', (e) => {
    if (e.ctrlKey || e.shiftKey || e.metaKey || e.altKey || !dialog.showModal) return;
    e.preventDefault();
    if (dialog.open) return;
    dialog.showModal();
    document.dispatchEvent(new Event('motionchange'));
    video.focus({ preventScroll: true });
    play();
  });
  for (const event of ['pointermove', 'pointerdown', 'keydown']) dialog.addEventListener(event, activity);
  video.addEventListener('playing', () => {
    retry.hidden = true;
    activity();
  });
  video.addEventListener('pause', activity);
  video.addEventListener('error', fail);
  retry.addEventListener('click', play);
  // Stop sound in the input event. The dialog's close event is dispatched later.
  const dismiss = () => {
    video.pause();
    dialog.close();
  };
  dialog.addEventListener('cancel', () => video.pause());
  close.addEventListener('click', dismiss);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dismiss();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    selected = tracks.find((el) => el.track.mode === 'showing')?.srclang ?? 'off';
    video.pause();
    clearTimeout(idle);
    video.removeAttribute('src');
    video.load();
    document.dispatchEvent(new Event('motionchange'));
    open.focus({ preventScroll: true });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
  });
  window.addEventListener('pagehide', () => {
    video.pause();
    dialog.close();
  });
}
