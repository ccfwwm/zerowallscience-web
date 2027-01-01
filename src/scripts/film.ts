import { canAnimate } from './navigation';

export function initFilm() {
  const box = document.querySelector<HTMLElement>('#film .screen')!;
  const preview = box.querySelector<HTMLVideoElement>('[data-preview]')!;
  const start = box.querySelector<HTMLAnchorElement>('[data-watch]')!;
  const quick = box.querySelector<HTMLAnchorElement>('[data-quick]')!;
  const retry = box.querySelector<HTMLButtonElement>('[data-replay]')!;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const header = document.querySelector<HTMLElement>('.site-header')!;
  let visible = false;
  let active: HTMLVideoElement | undefined;
  let trigger = start;

  function sync() {
    const showing = visible && !document.hidden && !document.querySelector('dialog[open]');
    if (!showing && !document.fullscreenElement && !document.pictureInPictureElement) active?.pause();
    if (!showing || active || !canAnimate() || connection?.saveData) {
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

  const ui = box.querySelector<HTMLElement>('[data-controls]')!;
  const caption = ui.querySelector<HTMLElement>('[data-subtitles]')!;
  const language = ui.querySelector<HTMLSelectElement>('[data-track]')!;
  const seek = ui.querySelector<HTMLInputElement>('input')!;
  const toggle = ui.querySelector<HTMLButtonElement>('[data-toggle]')!;
  const mute = ui.querySelector<HTMLButtonElement>('[data-volume]')!;
  const expand = ui.querySelector<HTMLButtonElement>('[data-expand]')!;
  const clock = ui.querySelector<HTMLElement>('[data-clock]')!;
  const total = ui.querySelector<HTMLElement>('[data-end]')!;
  const zh = document.documentElement.lang.startsWith('zh');
  const time = (v: number) => Math.floor(v / 60) + ':' + String(Math.floor(v % 60)).padStart(2, '0');
  const feature = box.querySelector<HTMLVideoElement>('#feature')!;
  const tracks = [...feature.textTracks];
  function showCue() {
    const track = tracks.find((t) => t.mode === 'hidden');
    const cue = track?.activeCues?.[0] as VTTCue | undefined;
    const lines = cue?.text.split('\n') ?? [];
    caption.children[0].textContent = track?.language === 'en' ? '' : (lines[0] ?? '');
    caption.children[1].textContent = track?.language === 'en' ? (lines[0] ?? '') : (lines[1] ?? '');
  }
  function selectCaptions(native = false) {
    for (const track of tracks)
      track.mode = track.language === language.value ? (native ? 'showing' : 'hidden') : 'disabled';
    caption.hidden = language.value === 'off';
    language.parentElement!.classList.toggle('off', language.value === 'off');
    showCue();
  }
  for (const track of tracks) track.addEventListener('cuechange', showCue);
  language.addEventListener('change', () => selectCaptions());
  function update() {
    if (!active) return;
    const { duration, currentTime, paused, muted } = active;
    clock.textContent = time(currentTime);
    total.textContent = Number.isFinite(duration) ? ' / ' + time(duration) : '';
    seek.max = String(Number.isFinite(duration) ? duration : 0);
    seek.value = String(currentTime);
    seek.style.setProperty('--played', (duration ? (100 * currentTime) / duration : 0) + '%');
    seek.setAttribute('aria-valuetext', clock.textContent + total.textContent);
    toggle.classList.toggle('paused', paused);
    toggle.setAttribute('aria-label', paused ? (zh ? '播放' : 'Play') : zh ? '暂停' : 'Pause');
    mute.classList.toggle('muted', muted);
    mute.setAttribute('aria-label', muted ? (zh ? '开启声音' : 'Unmute') : zh ? '静音' : 'Mute');
  }
  function togglePlay() {
    const movie = active;
    if (!movie || movie.controls) return;
    if (movie.paused)
      void movie.play().catch((e) => {
        if (e.name !== 'AbortError') fail(movie);
      });
    else movie.pause();
  }
  toggle.addEventListener('click', togglePlay);
  ui.querySelector('[data-return]')!.addEventListener('click', restore);
  mute.addEventListener('click', () => {
    if (active) active.muted = !active.muted;
  });
  seek.addEventListener('input', () => {
    if (active && Number.isFinite(active.duration)) active.currentTime = seek.valueAsNumber;
  });
  type IOSMovie = HTMLVideoElement & {
    webkitEnterFullscreen?: () => void;
  };
  function leaveNative() {
    if (!active || !active.controls || document.fullscreenElement) return;
    active.controls = false;
    if (active === feature) {
      language.value = tracks.find((t) => t.mode === 'showing')?.language ?? 'off';
      selectCaptions();
    }
    if (active.ended) restore();
  }
  expand.addEventListener('click', async () => {
    const movie = active as IOSMovie | undefined;
    if (!movie) return;
    movie.controls = true;
    if (movie === feature) selectCaptions(true);
    try {
      if (document.fullscreenEnabled && movie.requestFullscreen) await movie.requestFullscreen();
      else if (movie.webkitEnterFullscreen) movie.webkitEnterFullscreen();
      else leaveNative();
    } catch {
      leaveNative();
    }
  });
  document.addEventListener('fullscreenchange', leaveNative);
  function fail(video: HTMLVideoElement) {
    if (video !== active) return;
    box.removeAttribute('aria-busy');
    retry.hidden = false;
    retry.focus({ preventScroll: true });
  }
  function play(link: HTMLAnchorElement) {
    const video = box.querySelector<HTMLVideoElement>('#' + link.getAttribute('aria-controls'))!;
    trigger = link;
    active = video;
    box.setAttribute('aria-busy', 'true');
    preview.pause();
    start.hidden = quick.hidden = preview.hidden = retry.hidden = true;
    video.hidden = false;
    video.controls = false;
    ui.hidden = false;
    caption.hidden = language.parentElement!.hidden = video !== feature;
    expand.hidden = !(document.fullscreenEnabled || (video as IOSMovie).webkitEnterFullscreen);
    update();
    const rect = box.getBoundingClientRect();
    const top = header.offsetHeight;
    if (rect.top < top + 12 || rect.bottom > innerHeight - 12)
      window.scrollBy({
        top: rect.top + (rect.height - innerHeight - top) / 2,
        behavior: canAnimate() ? 'smooth' : 'instant',
      });

    if (!video.src || video.error) {
      const compact = matchMedia('(max-width: 700px)').matches || connection?.saveData;
      const tracks = [...video.querySelectorAll('track')];
      for (const el of tracks) if (!el.hasAttribute('src')) el.src = el.dataset.file!;
      video.src = compact && link.dataset.mobile ? link.dataset.mobile : link.href;
    } else video.currentTime = 0;

    if (video === feature) selectCaptions();
    toggle.focus({ preventScroll: true });
    void video.play().catch((error) => {
      if (error.name !== 'AbortError') fail(video);
    });
  }
  function restore() {
    if (!active || document.fullscreenElement || document.pictureInPictureElement) return;
    const focused = box.contains(document.activeElement);
    ui.hidden = true;
    box.removeAttribute('aria-busy');
    active.pause();
    active.hidden = retry.hidden = true;
    active = undefined;
    start.hidden = quick.hidden = preview.hidden = false;
    if (focused) trigger.focus({ preventScroll: true });
    sync();
  }
  retry.addEventListener('click', () => play(trigger));
  box.addEventListener('keydown', (event) => {
    if (!active || active.controls) return;
    if (event.key === 'Escape') restore();
    if (event.target instanceof HTMLSelectElement || event.target instanceof HTMLInputElement) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      if (Number.isFinite(active.duration))
        active.currentTime = Math.max(
          0,
          Math.min(active.duration, active.currentTime + (event.key === 'ArrowRight' ? 5 : -5)),
        );
    }
  });
  for (const link of [start, quick]) {
    const video = box.querySelector<HTMLVideoElement>('#' + link.getAttribute('aria-controls'))!;
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      play(link);
    });
    for (const name of ['loadedmetadata', 'timeupdate', 'play', 'pause', 'volumechange', 'durationchange'])
      video.addEventListener(name, update);
    video.addEventListener('webkitendfullscreen', leaveNative);
    video.addEventListener('click', togglePlay);
    video.addEventListener('error', () => fail(video));
    video.addEventListener('waiting', () => {
      if (active === video && !video.paused) box.setAttribute('aria-busy', 'true');
    });
    video.addEventListener('canplay', () => {
      if (active === video) box.removeAttribute('aria-busy');
    });
    video.addEventListener('playing', () => {
      box.removeAttribute('aria-busy');
      retry.hidden = true;
    });
    video.addEventListener('ended', restore);
    video.addEventListener('leavepictureinpicture', () => {
      if (video.ended && active === video) restore();
    });
  }
}
