import { initWorkbench, initCases, initReading, canAnimate } from './navigation';
import { animate, inView } from 'motion';
import { detectPlatformTarget } from '../lib/download-platform.mjs';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const paused = () => document.documentElement.classList.contains('motion-paused');
function motionControl() {
  const control = document.querySelector<HTMLButtonElement>('[data-motion-toggle]');
  if (!control) return;
  const update = (stop: boolean) => {
    document.documentElement.classList.toggle('motion-paused', stop);
    control.hidden = reduced.matches;
    const cn = document.documentElement.lang === 'zh-CN';
    control.title = stop ? (cn ? '恢复动效' : 'Enable motion') : cn ? '减少动效' : 'Reduce motion';
    control.setAttribute('aria-label', control.title);
    if (stop)
      document.getAnimations().forEach((a) => {
        if (a.constructor.name === 'Animation') a.cancel();
      });
    control.setAttribute('aria-pressed', String(stop));
    document.dispatchEvent(new Event('motionchange'));
  };
  let saved = false;
  try {
    saved = localStorage.getItem('portal-pause') === '1';
  } catch {}
  update(saved);
  control.addEventListener('click', () => {
    update(!paused());
    try {
      localStorage.setItem('portal-pause', paused() ? '1' : '0');
    } catch {}
  });
  reduced.addEventListener('change', () => update(paused()));
}

function initDownloads() {
  const root = document.querySelector<HTMLElement>('[data-download-root]');
  if (!root) return;
  const cards = [...root.querySelectorAll<HTMLAnchorElement>('[data-download-card]')];
  const choices = [...root.querySelectorAll<HTMLButtonElement>('[data-platform-choice]')];
  const primary = root.querySelector<HTMLAnchorElement>('[data-download-primary]');
  const status = root.querySelector<HTMLElement>('[data-download-status]');
  const primaryLabel = root.querySelector<HTMLElement>('[data-download-primary-label]');
  const primarySize = root.querySelector<HTMLElement>('[data-download-primary-size]');
  const lang = document.documentElement.lang === 'zh-CN' ? 'zh' : 'en';
  const names: Record<string, string> =
    lang === 'zh'
      ? {
          'win-x64': 'Windows',
          'mac-arm64': 'macOS Apple 芯片',
          'mac-x64': 'macOS Intel',
          'linux-x64': 'Linux',
        }
      : {
          'win-x64': 'Windows',
          'mac-arm64': 'macOS Apple silicon',
          'mac-x64': 'macOS Intel',
          'linux-x64': 'Linux',
        };
  let manual = false;
  const choose = (target: string | null) => {
    const card = cards.find((item) => item.dataset.platform === target);
    choices.forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.platformChoice === target)),
    );
    cards.forEach((item) => {
      const current = item === card;
      item.setAttribute('aria-current', String(current));
      const badge = item.querySelector<HTMLElement>('[data-download-recommended]');
      if (badge) badge.hidden = !current || manual;
    });
    if (!card || !primary) {
      primary?.setAttribute('aria-disabled', 'true');
      primary?.removeAttribute('href');
      if (status)
        status.textContent =
          lang === 'zh'
            ? '请选择电脑系统，或复制链接到电脑打开。'
            : 'Choose your computer platform or copy the link to open on desktop.';
      return;
    }
    primary.href = card.href;
    primary.download = card.download;
    primary.setAttribute('aria-disabled', 'false');
    if (primaryLabel)
      primaryLabel.textContent = (lang === 'zh' ? '下载 ' : 'Download ') + names[target || ''];
    if (primarySize) primarySize.textContent = card.querySelector('[data-file-size]')?.textContent || '';
    if (status)
      status.textContent =
        (manual
          ? lang === 'zh'
            ? '已选择 · '
            : 'Selected · '
          : lang === 'zh'
            ? '当前设备推荐 · '
            : 'Recommended · ') + names[target || ''];
  };
  const nav = navigator as Navigator & {
    userAgentData?: {
      architecture?: string;
      platform?: string;
      getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }>;
    };
  };
  const info = {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
    architecture: nav.userAgentData?.architecture,
  };
  choose(detectPlatformTarget(info));
  choices.forEach((button) =>
    button.addEventListener('click', () => {
      manual = true;
      choose(button.dataset.platformChoice || null);
    }),
  );
  if (/mac/i.test(info.platform) && nav.userAgentData?.getHighEntropyValues) {
    void nav.userAgentData
      .getHighEntropyValues(['architecture'])
      .then((result) => {
        if (!manual && result.architecture)
          choose(detectPlatformTarget({ ...info, architecture: result.architecture }));
      })
      .catch(() => {});
  }
  const copy = root.querySelector<HTMLButtonElement>('[data-copy-download]');
  copy?.addEventListener('click', async () => {
    const href = location.origin + location.pathname + '#download';
    try {
      await navigator.clipboard.writeText(href);
      copy.textContent = lang === 'zh' ? '下载页链接已复制' : 'Download link copied';
    } catch {
      copy.textContent = href;
      window.getSelection()?.selectAllChildren(copy);
    }
  });
  document.querySelectorAll<HTMLAnchorElement>('[data-download-trigger]').forEach((trigger) =>
    trigger.addEventListener('click', () => {
      const selected = choices.find((button) => button.getAttribute('aria-pressed') === 'true');
      window.setTimeout(() => (selected ? primary : choices[0])?.focus({ preventScroll: true }), 0);
    }),
  );
}
function initViewer(dialog: HTMLDialogElement) {
  const stage = dialog.querySelector('.viewer-body')!;
  const title = dialog.querySelector('strong')!;
  const closeButton = dialog.querySelector<HTMLButtonElement>('[data-viewer-close]')!;
  const zoom = dialog.querySelector<HTMLButtonElement>('[data-native-toggle]')!;
  const cn = document.documentElement.lang === 'zh-CN';
  function nativeSize(enabled: boolean) {
    dialog.toggleAttribute('data-native', enabled);
    zoom.setAttribute('aria-pressed', String(enabled));
    zoom.textContent = enabled ? (cn ? '适合窗口' : 'Fit image') : cn ? '原始像素' : 'Actual size';
    stage.scrollTo(0, 0);
  }
  const enlarge = () => nativeSize(!dialog.hasAttribute('data-native'));
  zoom.addEventListener('click', enlarge);
  let opener: HTMLElement | null = null;
  function finish() {
    if (dialog.classList.contains('shown') || !dialog.open) return;
    dialog.close();
    stage.replaceChildren();
    opener?.focus({ preventScroll: true });
  }
  const dismiss = () => {
    dialog.classList.remove('shown');
    if (!dialog.getAnimations().length) finish();
  };
  dialog.addEventListener('transitionend', (e) => {
    if (e.target === dialog && e.propertyName === 'opacity') finish();
  });
  dialog.addEventListener('transitioncancel', () => {
    if (!dialog.getAnimations().length) finish();
  });
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    dismiss();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dismiss();
  });
  closeButton.addEventListener('click', dismiss);
  document.querySelectorAll<HTMLAnchorElement>('[data-zoom]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      e.preventDefault();
      opener = link;
      const kind = link.dataset.zoomKind || 'image';
      title.textContent = link.dataset.zoomLabel || 'FigureYa';
      dialog.dataset.kind = kind;
      nativeSize(false);
      zoom.hidden = kind !== 'image';
      const content = kind === 'report' ? document.createElement('iframe') : new Image();
      if (content instanceof HTMLIFrameElement) {
        content.title = title.textContent;
        content.setAttribute('sandbox', '');
        content.referrerPolicy = 'no-referrer';
      } else {
        content.alt = title.textContent;
        if (kind === 'image') content.addEventListener('click', enlarge);
      }
      content.src = link.href;
      stage.replaceChildren(content);
      if (!dialog.open) dialog.showModal();
      dialog.getBoundingClientRect();
      dialog.classList.add('shown');
      closeButton.focus({ preventScroll: true });
    });
  });
}

export function initPortal() {
  const nav = document.querySelector<HTMLElement>('#site-menu')!;
  const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle')!;
  const menu = (open: boolean) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open) nav.querySelector('a')?.focus();
  };
  toggle.addEventListener('click', () => menu(!nav.classList.contains('is-open')));
  document.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('.menu-toggle')) menu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      menu(false);
      toggle.focus();
    }
  });
  document.querySelectorAll<HTMLAnchorElement>('.language-link').forEach((a) => {
    a.addEventListener('click', () => {
      a.search = location.search;
      a.hash = location.hash;
    });
  });
  const contact = document.querySelector<HTMLDialogElement>('#community')!;
  const contactLink = document.querySelector<HTMLAnchorElement>('[data-contact]')!;
  const showContact = () => {
    if (!contact.open) contact.showModal();
  };
  contactLink.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !contact.showModal) return;
    e.preventDefault();
    showContact();
  });
  contact.addEventListener('click', (e) => {
    if (e.target === contact) contact.close();
  });
  contact.addEventListener('close', () => {
    if (location.hash === '#community')
      history.replaceState(history.state, '', location.pathname + location.search);
  });
  const handleContact = () => {
    if (location.hash === '#community' && typeof contact.showModal === 'function') showContact();
    else if (contact.open) contact.close();
  };
  window.addEventListener('hashchange', handleContact);
  handleContact();
  motionControl();
  initWorkbench();
  initCases();
  initReading();
  inView(
    '[data-reveal]',
    (el) => {
      el.classList.add('revealed');
      if (canAnimate())
        animate(
          el,
          { opacity: [0.25, 1], y: [24, 0] },
          {
            delay: Math.min(3, Number(el.getAttribute('data-order')) || 0) * 0.065,
            duration: 0.61,
            ease: [0.22, 1, 0.36, 1],
          },
        );
    },
    { amount: 0.04 },
  );
  document.documentElement.setAttribute('data-ready', '');
  initDownloads();
  const meter = document.querySelectorAll<HTMLElement>('.cg-meter i');
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('[data-cellgemma-tab]')];
  const panels = [...document.querySelectorAll<HTMLElement>('[data-cellgemma-panel]')];
  const select = (index: number) => {
    document.querySelector<HTMLElement>('.cg-visual')!.dataset.step = String(index);
    meter.forEach((el, i) => el.classList.toggle('lit', i <= index));
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(index === i));
      tab.tabIndex = index === i ? 0 : -1;
      panels[i].setAttribute('aria-hidden', String(index !== i));
      panels[i].tabIndex = tab.tabIndex;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (e) => {
      const next: Record<string, number> = {
        Home: 0,
        End: tabs.length - 1,
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
      };
      if (!(e.key in next)) return;
      e.preventDefault();
      select(next[e.key]);
      tabs[next[e.key]].focus();
    });
  });
  initViewer(document.querySelector<HTMLDialogElement>('.viewer')!);
  const copy = document.querySelector<HTMLButtonElement>('[data-copy]');
  const cn = document.documentElement.lang === 'zh-CN';
  copy?.addEventListener('click', async () => {
    const prompt = document.getElementById('prompt')!;
    try {
      await navigator.clipboard.writeText(prompt.innerText);
      copy.textContent = cn ? '已复制' : 'Copied';
    } catch {
      window.getSelection()?.selectAllChildren(prompt);
      copy.textContent = cn ? '已选中，请手动复制' : 'Selected · Copy manually';
    }
  });
}
