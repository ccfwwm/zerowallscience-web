import { canAnimate } from './navigation';

// On ultrawide screens, extend only the edge colours under the unused space.
// The video itself remains the original aspect ratio, including the captions.
function fillSides(film: HTMLVideoElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingQuality = 'high';
  let raf = 0;
  let prev = -1;
  const draw = () => {
    raf = 0;
    if (canvas.hidden) return;
    const { videoWidth: w, videoHeight: h } = film;
    if (w && h && film.readyState >= 2 && Math.abs(film.currentTime - prev) > 0.064) {
      const band = Math.floor(w * 0.045);
      ctx.drawImage(film, 0, 0, band, h, 0, 0, 8, canvas.height);
      ctx.drawImage(film, w - band, 0, band, h, 8, 0, 8, canvas.height);
      prev = film.currentTime;
    }
    if (!film.paused && !film.ended) raf = requestAnimationFrame(draw);
  };
  const sync = () => {
    canvas.hidden = film.hidden || film.clientWidth <= (film.clientHeight * 16) / 9 + 1;
    cancelAnimationFrame(raf);
    draw();
  };
  new ResizeObserver(sync).observe(film);
  for (const event of ['playing', 'seeked', 'loadeddata']) film.addEventListener(event, sync);
}

export function initFilm() {
  const box = document.querySelector<HTMLElement>('#film .player')!;
  const preview = box.querySelector<HTMLVideoElement>('[data-preview]')!;
  const start = box.querySelector<HTMLAnchorElement>('[data-watch]')!;
  const film = box.querySelector<HTMLVideoElement>('#feature')!;
  fillSides(film, box.querySelector<HTMLCanvasElement>('.edge-colors')!);
  const retry = box.querySelector<HTMLButtonElement>('[data-replay]')!;
  const tracks = [...film.querySelectorAll('track')];
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const header = document.querySelector<HTMLElement>('.site-header')!;
  let visible = false,
    inFrame = false;
  const usesHeaderSpace = () => box.clientHeight + header.offsetHeight > window.innerHeight;
  function updateHeader() {
    header.toggleAttribute('data-film-edge', inFrame && !film.hidden && retry.hidden && usesHeaderSpace());
  }
  new ResizeObserver(updateHeader).observe(box);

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
  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      inFrame = entry.intersectionRatio >= 0.65;
      updateHeader();
      sync();
    },
    { threshold: [0, 0.65] },
  ).observe(box);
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
    updateHeader();
    retry.focus({ preventScroll: true });
  }
  function play() {
    preview.pause();
    start.hidden = preview.hidden = retry.hidden = true;
    box.classList.add('playing');
    film.hidden = false;
    const rect = box.getBoundingClientRect();
    const top = usesHeaderSpace() ? 0 : header.offsetHeight;
    updateHeader();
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
    updateHeader();
    if (focused) start.focus({ preventScroll: true });
    sync();
  });
}
