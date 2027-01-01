import { canAnimate } from './navigation';

export function initFilm() {
  const box = document.querySelector<HTMLElement>('#film .screen')!;
  const preview = box.querySelector<HTMLVideoElement>('[data-preview]')!;
  const start = box.querySelector<HTMLAnchorElement>('[data-watch]')!;
  const retry = box.querySelector<HTMLButtonElement>('[data-replay]')!;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const header = document.querySelector<HTMLElement>('.site-header')!;
  let visible = false;
  let active: HTMLVideoElement | undefined;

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
  let cueTimer: number | undefined;
  let displayed: VTTCue | undefined;
  function showCue() {
    window.clearTimeout(cueTimer);
    const track = tracks.find((t) => t.mode === 'hidden');
    const now = feature.currentTime;
    // WebKit can deliver cuechange late. Schedule just the next boundary,
    // always checking media time again after a seek, stall or speed change.
    const next = Array.from(track?.cues ?? []).find((q) => q.endTime > now) as VTTCue | undefined;
    const cue = next && next.startTime <= now ? next : undefined;
    if (next && !feature.paused && !feature.seeking && feature.readyState >= 3 && feature.playbackRate > 0) {
      const boundary = cue ? cue.endTime : next.startTime;
      cueTimer = window.setTimeout(showCue, Math.max(8, ((boundary - now) * 1000) / feature.playbackRate));
    }
    if (cue === displayed) return;
    displayed = cue;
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
  for (const el of feature.querySelectorAll('track')) el.addEventListener('load', showCue);
  for (const event of ['playing', 'waiting', 'pause', 'seeking', 'seeked', 'ratechange'])
    feature.addEventListener(event, showCue);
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
    language.value = tracks.find((t) => t.mode === 'showing')?.language ?? 'off';
    selectCaptions();
    if (active.ended) restore();
  }
  expand.addEventListener('click', async () => {
    const movie = active as IOSMovie | undefined;
    if (!movie) return;
    movie.controls = true;
    selectCaptions(true);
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
  function play() {
    active = feature;
    box.setAttribute('aria-busy', 'true');
    preview.pause();
    start.hidden = preview.hidden = retry.hidden = true;
    feature.hidden = false;
    feature.controls = false;
    ui.hidden = false;
    expand.hidden = !(document.fullscreenEnabled || (feature as IOSMovie).webkitEnterFullscreen);
    update();
    const rect = box.getBoundingClientRect();
    const top = header.offsetHeight;
    if (rect.top < top + 12 || rect.bottom > innerHeight - 12)
      window.scrollBy({
        top: rect.top + (rect.height - innerHeight - top) / 2,
        behavior: canAnimate() ? 'smooth' : 'instant',
      });

    if (!feature.src || feature.error) {
      const compact = matchMedia('(max-width: 700px)').matches || connection?.saveData;
      for (const el of feature.querySelectorAll('track')) {
        if (!el.hasAttribute('src')) el.src = el.dataset.file!;
      }
      feature.src = compact && start.dataset.mobile ? start.dataset.mobile : start.href;
    } else feature.currentTime = 0;

    selectCaptions();
    toggle.focus({ preventScroll: true });
    void feature.play().catch((error) => {
      if (error.name !== 'AbortError') fail(feature);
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
    start.hidden = preview.hidden = false;
    if (focused) start.focus({ preventScroll: true });
    sync();
  }
  retry.addEventListener('click', play);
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
  start.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    play();
  });
  for (const name of ['loadedmetadata', 'timeupdate', 'play', 'pause', 'volumechange', 'durationchange'])
    feature.addEventListener(name, update);
  feature.addEventListener('webkitendfullscreen', leaveNative);
  feature.addEventListener('click', togglePlay);
  feature.addEventListener('error', () => fail(feature));
  feature.addEventListener('waiting', () => {
    if (active === feature && !feature.paused) box.setAttribute('aria-busy', 'true');
  });
  feature.addEventListener('canplay', () => {
    if (active === feature) box.removeAttribute('aria-busy');
  });
  feature.addEventListener('playing', () => {
    box.removeAttribute('aria-busy');
    retry.hidden = true;
  });
  feature.addEventListener('ended', restore);
  feature.addEventListener('leavepictureinpicture', () => {
    if (feature.ended && active === feature) restore();
  });
}
