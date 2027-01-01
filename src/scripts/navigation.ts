const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const canAnimate = () =>
  !reduced.matches && !document.documentElement.classList.contains('motion-paused');

export function initWorkbench() {
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('[data-task]')];
  if (!tabs.length) return;
  const panels = tabs.map((tab) => document.getElementById(tab.dataset.task!)!);
  const photo = document.querySelector<HTMLAnchorElement>('#workflow [data-zoom]')!;
  const title = photo.querySelector<HTMLElement>('[data-zoom-title]')!;
  const choose = (index: number, save = false) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    const { photo: src, photoLabel: label } = tabs[index].dataset;
    photo.href = src!;
    title.textContent = photo.dataset.zoomLabel = label!;
    if (save) history.replaceState(history.state, '', '#' + panels[index].id);
  };
  function restore(event?: HashChangeEvent) {
    const index = panels.findIndex((panel) => '#' + panel.id === location.hash);
    if (index === -1) {
      if (location.hash === '#workflow' || !panels.some((panel) => panel.hidden)) choose(0);
      return;
    }
    const panel = panels[index];
    const reveal = event && panel.hidden;
    choose(index);
    // A fragment that was hidden during native hash navigation needs an
    // explicit scroll once its panel participates in layout.
    if (reveal) panel.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'start', behavior: reveal && canAnimate() ? 'smooth' : 'instant' });
  }
  restore();
  window.addEventListener('hashchange', restore);
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => choose(i, true));
    tab.addEventListener('keydown', (e) => {
      const keys: Record<string, number> = {
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        ArrowRight: (i + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!(e.key in keys)) return;
      e.preventDefault();
      choose(keys[e.key], true);
      tabs[keys[e.key]].focus({ preventScroll: true });
    });
  });
}

export function initReading() {
  const header = document.querySelector<HTMLElement>('.site-header,.doc-header')!;
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>('.nav-links a[href^="#"],.doc-toc a[href^="#"]'),
  ];
  const targets = links.map((a) => document.getElementById(a.hash.slice(1)));
  let frame = 0;
  const render = () => {
    frame = 0;
    const y = Math.max(0, window.scrollY);
    const max = document.documentElement.scrollHeight - innerHeight;
    const boundary = header.offsetHeight + 64;
    const active = targets.findIndex(
      (el) =>
        el && el.getBoundingClientRect().top <= boundary && el.getBoundingClientRect().bottom > boundary,
    );
    let chapter = -1;
    if (header.classList.contains('doc-header'))
      targets.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= boundary) chapter = i;
      });
    links.forEach((link, i) => {
      if (i === (chapter >= 0 ? chapter : active)) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    header.style.setProperty('--read', String(max > 0 ? Math.min(1, y / max) : 0));
  };
  const update = () => {
    if (!frame) frame = requestAnimationFrame(render);
  };
  for (const event of ['scroll', 'resize', 'pageshow'])
    window.addEventListener(event, update, { passive: true });
  document.addEventListener('motionchange', update);
  update();
}

// Keep list state on the detail history entry. Only transfer a context on a normal
// same-tab navigation. A shared detail URL always has a clean directory fallback.
export function initCases() {
  const back = document.querySelector<HTMLAnchorElement>('[data-directory]');
  const pending = 'zerowall-case-origin';
  let context = history.state?.catalog;
  try {
    const value = sessionStorage.getItem(pending);
    sessionStorage.removeItem(pending);
    if (value && back) {
      const record = JSON.parse(value);
      if (record.to === location.pathname && Date.now() - record.at < 30000) {
        context = record.context;
        history.replaceState({ ...history.state, catalog: context }, '');
      }
    }
  } catch {}
  if (back && context) {
    back.search = context.query;
    back.hash = 'case-' + context.card;
  }
  const cards = document.querySelectorAll<HTMLAnchorElement>(
    '.module-card,[data-next-module],.language-link',
  );
  cards.forEach((link) =>
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      const source = link.dataset.case ? { card: link.dataset.case, query: location.search } : context;
      if (!source) return;
      try {
        sessionStorage.setItem(
          pending,
          JSON.stringify({ to: link.pathname, at: Date.now(), context: source }),
        );
      } catch {}
    }),
  );
  const reset = () =>
    document.querySelectorAll<HTMLElement>('[data-morph]').forEach((el) => {
      el.style.removeProperty('view-transition-name');
      delete el.dataset.morph;
    });
  const pair = (other: string) => {
    reset();
    const page = document.querySelector('[data-detail]');
    const id = page?.getAttribute('data-detail') || other.split('/').filter(Boolean).pop();
    if (!id || !canAnimate()) return;
    const source = document.querySelector('[data-case="' + CSS.escape(id) + '"]');
    const photo = (page || source?.closest('.example') || source)?.querySelector('img');
    const name = page ? document.querySelector('h1') : source?.querySelector('h3');
    [photo, name].forEach((node, i) => {
      if (node instanceof HTMLElement) {
        node.dataset.morph = '';
        node.style.setProperty('view-transition-name', i ? 'case-name' : 'case-art');
      }
    });
  };
  for (const event of ['pageswap', 'pagereveal'])
    window.addEventListener(event, (e) => {
      const info = e as Event & {
        viewTransition?: { finished: Promise<void>; skipTransition: () => void };
        activation?: { entry?: { url?: string } };
      };
      const transition = info.viewTransition;
      if (!transition) return;
      if (!canAnimate()) {
        transition.skipTransition();
        return;
      }
      const previous = (window as Window & { navigation?: { activation?: { from?: { url?: string } } } })
        .navigation?.activation?.from?.url;
      const url = event === 'pageswap' ? info.activation?.entry?.url : previous;
      if (url) pair(new URL(url).pathname);
      void transition.finished.then(reset, reset);
    });
}
