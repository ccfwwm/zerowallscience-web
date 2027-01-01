import { canAnimate } from './navigation';

export function initFilm() {
  const box = document.querySelector<HTMLElement>('#film .player')!;
  const preview = box.querySelector<HTMLVideoElement>('[data-preview]')!;
  const start = box.querySelector<HTMLAnchorElement>('[data-watch]')!;
  const film = box.querySelector<HTMLVideoElement>('#feature')!;
  const retry = box.querySelector<HTMLButtonElement>('[data-replay]')!;
  const tracks = [...film.querySelectorAll('track')];
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  let visible = false;

  function sync() {
    const active = visible && !document.hidden && !document.querySelector('dialog[open]');
    if (!active && !film.paused && !document.fullscreenElement && !document.pictureInPictureElement)
      film.pause();
    if (!active || start.hidden || !canAnimate() || connection?.saveData) {
      preview.pause();
      return;
    }
    preview.muted = true;
    if (!preview.hasAttribute('src')) preview.src = preview.dataset.file!;
    if (preview.paused)
      void preview.play().catch(() => {
        /* Keep the poster on autoplay restrictions. */
      });
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(box);
  new MutationObserver(sync).observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['open'],
  });
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('motionchange', sync);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', sync);

  function fail() {
    if (!start.hidden) return;
    retry.hidden = false;
    retry.focus({ preventScroll: true });
  }
  function play() {
    preview.pause();
    start.hidden = preview.hidden = retry.hidden = true;
    box.classList.add('playing');
    film.hidden = false;
    const rect = box.getBoundingClientRect();
    const top = document.querySelector('.site-header')!.clientHeight;
    if (rect.top < top || rect.bottom > innerHeight)
      window.scrollBy({
        top: rect.top + (rect.height - innerHeight - top) / 2,
        behavior: canAnimate() ? 'smooth' : 'instant',
      });
    const compact = matchMedia('(max-width: 700px)').matches || connection?.saveData;
    if (!film.src || film.error) {
      for (const el of tracks) if (!el.hasAttribute('src')) el.src = el.dataset.file!;
      film.src = compact && start.dataset.mobile ? start.dataset.mobile : start.href;
      for (const el of tracks) el.track.mode = el.srclang === 'mul' ? 'showing' : 'disabled';
    } else film.currentTime = 0;
    film.muted = false;
    film.focus({ preventScroll: true });
    void film.play().catch((error) => {
      if (error.name !== 'AbortError') fail();
    });
  }
  start.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    play();
  });
  retry.addEventListener('click', play);
  film.addEventListener('error', fail);
  film.addEventListener('playing', () => {
    retry.hidden = true;
  });
  film.addEventListener('ended', () => {
    if (document.fullscreenElement || document.pictureInPictureElement) return;
    const focused = document.activeElement === film;
    box.classList.remove('playing');
    start.hidden = preview.hidden = false;
    film.hidden = true;
    if (focused) start.focus({ preventScroll: true });
    sync();
  });
}
