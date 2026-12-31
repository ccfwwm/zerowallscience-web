import {initReading} from './navigation'
initReading()
type SearchItem = { title: string; url: string; keywords: string };

const search = document.querySelector<HTMLElement>('[data-doc-search]');
const query = search?.querySelector<HTMLInputElement>('input');
const results = search?.querySelector<HTMLElement>('.doc-results');
const searchStatus = search?.querySelector<HTMLElement>('[data-doc-search-status]');
const index = search?.querySelector<HTMLScriptElement>('script');
if (search && query && results && searchStatus && index) {
  const entries = JSON.parse(index.textContent ?? '[]') as SearchItem[];
  search.hidden = false;
  const close = () => {
    results.hidden = true;
    query.setAttribute('aria-expanded', 'false');
  };
  query.addEventListener('input', () => {
    const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    results.replaceChildren();
    if (!words.length) {
      searchStatus.textContent = '';
      close();
      return;
    }
    const matches = entries.filter(entry => words.every(word => (entry.title + ' ' + entry.keywords).toLowerCase().includes(word)));
    for (const entry of matches) {
      const link = document.createElement('a');
      link.href = entry.url;
      link.textContent = entry.title;
      results.append(link);
    }
    if (!matches.length) results.textContent = '没有找到匹配的文档。';
    searchStatus.textContent = matches.length ? '找到 ' + matches.length + ' 篇文档' : '没有搜索结果';
    results.hidden = false;
    query.setAttribute('aria-expanded', 'true');
  });
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      query.focus();
      close();
    }
    if (event.key === 'ArrowDown' && event.target === query && !results.hidden) {
      event.preventDefault();
      results.querySelector('a')?.focus();
    }
  });
  search.addEventListener('focusout', event => {
    if (!search.contains(event.relatedTarget as Node | null)) close();
  });
  query.addEventListener('focus', () => {
    if (query.value.trim()) query.dispatchEvent(new Event('input'));
  });
}

const menu = document.querySelector<HTMLDetailsElement>('.doc-mobile-nav');
const wide = matchMedia('(min-width: 961px)');
if (menu) {
  const sync = () => { menu.open = wide.matches; };
  sync();
  wide.addEventListener('change', sync);
}

const dialog = document.querySelector<HTMLDialogElement>('.doc-image-dialog');
const preview = dialog?.querySelector('img');
const zoom = dialog?.querySelector<HTMLButtonElement>('[data-doc-zoom]');
const stage = dialog?.querySelector<HTMLElement>('.doc-image-stage');
const originalLink = dialog?.querySelector<HTMLAnchorElement>('[data-doc-open]');
if (dialog && preview && zoom && stage && originalLink && typeof dialog.showModal === 'function') {
  let origin: HTMLAnchorElement | undefined;
  const finish = () => {
    if (!dialog.classList.contains('shown') && dialog.open) {
      dialog.close();
      origin?.focus({preventScroll:true});
    }
  };
  const dismiss = () => {
    dialog.classList.remove('shown');
    if (!dialog.getAnimations().length) finish();
  };
  dialog.addEventListener('transitionend', e => {
    if (e.target === dialog && e.propertyName === 'opacity') finish();
  });
  dialog.addEventListener('transitioncancel', () => { if (!dialog.getAnimations().length) finish() });
  dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss() });
  function showOriginalSize(full: boolean) {
    if (!dialog || !zoom || !stage) return;
    dialog.toggleAttribute('data-original-size', full);
    zoom.setAttribute('aria-pressed', String(full));
    zoom.textContent = full ? '适合窗口' : '原始像素';
    stage.scrollTo(0, 0);
  }

  document.querySelectorAll<HTMLElement>('.doc-shot').forEach(figure => {
    figure.querySelectorAll<HTMLAnchorElement>('[data-doc-image]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        preview.src = link.href;
        preview.alt = figure.querySelector('img')?.alt ?? '';
        originalLink.href = link.href;
        showOriginalSize(false);
        origin = link;
        dialog.showModal();
        dialog.getBoundingClientRect();
        dialog.classList.add('shown');
      });
    });
  });
  zoom.addEventListener('click', () => {
    showOriginalSize(!dialog.hasAttribute('data-original-size'));
    if (dialog.hasAttribute('data-original-size')) stage.focus();
  });
  dialog.querySelector('[data-doc-close]')?.addEventListener('click', dismiss);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dismiss();
  });
}
