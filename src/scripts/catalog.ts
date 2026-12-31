const easing = 'cubic-bezier(.22,1,.36,1)';
import { canAnimate } from './navigation';

export function initCatalog() {
  const grid = document.querySelector<HTMLElement>('.catalog')!;
  const search = document.querySelector<HTMLInputElement>('[data-search]')!;
  const category = document.querySelector<HTMLSelectElement>('[data-category]')!;
  const prev = document.querySelector<HTMLButtonElement>('[data-prev]')!;
  const next = document.querySelector<HTMLButtonElement>('[data-next]')!;
  const empty = document.querySelector<HTMLElement>('[data-empty]')!;
  const params = new URLSearchParams(location.search);
  const cn = document.documentElement.lang === 'zh-CN';
  const size = Number(grid.dataset.size);
  const cards = [...grid.querySelectorAll<HTMLAnchorElement>('.module-card')].map((el) => ({
    el,
    query: el.dataset.query + ' ' + el.textContent!.toLowerCase(),
  }));
  let page = Math.max(1, parseInt(params.get('page') || '1') || 1);
  let shown = cards.slice(0, size);
  search.value = params.get('q') || '';
  category.value = params.get('family') || 'all';
  if (!category.value) category.value = 'all';
  function render(initial = false) {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    const matches = cards.filter(
      ({ el, query }) =>
        (category.value === 'all' || el.dataset.categoryId === category.value) &&
        words.every((word) => query.includes(word)),
    );
    const pages = Math.max(1, Math.ceil(matches.length / size));
    page = Math.min(pages, Math.max(1, page));
    const items = matches.slice((page - 1) * size, page * size);
    const bounds = grid.getBoundingClientRect();
    const before = new Map(shown.map(({ el }) => [el, el.getBoundingClientRect()]));
    grid.querySelectorAll('.exiting').forEach((el) => el.remove());
    grid.getAnimations().forEach((a) => a.cancel());
    for (const item of shown) {
      const { el } = item;
      el.getAnimations().forEach((a) => a.cancel());
      if (items.includes(item)) continue;
      if (!initial && canAnimate()) {
        const rect = before.get(el)!;
        const clone = el.cloneNode(true) as HTMLElement;
        clone.classList.add('exiting');
        clone.inert = true;
        clone.setAttribute('aria-hidden', 'true');
        clone.removeAttribute('id');
        clone.removeAttribute('data-case');
        clone.removeAttribute('href');
        clone.removeAttribute('data-module-detail');
        Object.assign(clone.style, {
          position: 'absolute',
          left: rect.left - bounds.left + 'px',
          top: rect.top - bounds.top + 'px',
          width: rect.width + 'px',
          height: rect.height + 'px',
          pointerEvents: 'none',
        });
        grid.append(clone);
        clone.animate({ opacity: [0.75, 0] }, { duration: 135, fill: 'forwards' }).onfinish = () =>
          clone.remove();
      }
      el.hidden = true;
    }
    items.forEach(({ el }) => {
      el.hidden = false;
    });
    const height = grid.getBoundingClientRect().height;
    if (!initial && canAnimate()) {
      for (const { el } of items) {
        const old = before.get(el),
          rect = el.getBoundingClientRect();
        const from = old
          ? 'translate(' + (old.left - rect.left) + 'px,' + (old.top - rect.top) + 'px)'
          : 'translateY(9px)';
        el.animate({ opacity: [old ? 1 : 0, 1], transform: [from, 'none'] }, { duration: 320, easing });
      }
      if (height !== bounds.height)
        grid.animate({ height: [bounds.height + 'px', height + 'px'] }, { duration: 320, easing });
    }
    shown = items;
    prev.disabled = page === 1;
    next.disabled = page >= pages;
    empty.hidden = !!matches.length;
    document.querySelector<HTMLElement>('.pagination')!.hidden = !matches.length;
    document.querySelector('[data-page]')!.textContent = page + ' / ' + pages;
    document.querySelector('[data-result-count]')!.textContent =
      matches.length + (cn ? ' 个案例' : ' results');
    const url = new URL(location.href);
    for (const [key, val] of [
      ['q', search.value],
      ['family', category.value === 'all' ? '' : category.value],
      ['page', page === 1 ? '' : String(page)],
    ]) {
      if (val) url.searchParams.set(key, val);
      else url.searchParams.delete(key);
    }
    if (!initial) url.hash = '';
    history.replaceState(history.state, '', url);
  }
  const filter = () => {
    page = 1;
    render();
  };
  search.addEventListener('input', filter);
  category.addEventListener('change', filter);
  document.querySelector('[data-reset]')?.addEventListener('click', () => {
    search.value = '';
    category.value = 'all';
    filter();
    search.focus();
  });
  const go = (delta: number) => {
    page += delta;
    render();
    document.querySelector('.filters')?.scrollIntoView({ block: 'start' });
    shown[0]?.el.focus({ preventScroll: true });
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  render(true);
  const source = document.getElementById(location.hash.slice(1));
  if (source?.matches('.module-card:not([hidden])')) {
    source.focus({ preventScroll: true });
    source.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
}
