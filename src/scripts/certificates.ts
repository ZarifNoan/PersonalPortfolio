const VALID_TABS = ['skills', 'literacy'] as const;
export type CertificateTab = (typeof VALID_TABS)[number];

export function parseCertificateTab(search: string): CertificateTab {
  const raw = new URLSearchParams(search).get('tab')?.trim().toLowerCase() ?? '';
  return (VALID_TABS as readonly string[]).includes(raw) ? (raw as CertificateTab) : 'skills';
}

export function initCertificateTabs(root: HTMLElement): void {
  const tablist = root.querySelector<HTMLElement>('[data-cert-tablist]');
  if (!tablist) return;
  const tabs = Array.from(tablist.querySelectorAll<HTMLButtonElement>('[data-cert-tab]'));
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-cert-panel]'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current: CertificateTab = 'skills';
  let running: Animation | null = null;

  const select = (target: CertificateTab, options: { push?: boolean; focus?: boolean; animate?: boolean } = {}) => {
    const { push = false, focus = false, animate = true } = options;
    const prev = current;
    current = target;
    const idx = tabs.findIndex((t) => t.dataset.certTab === target);
    tablist.style.setProperty('--tab-index', String(Math.max(0, idx)));

    tabs.forEach((tab) => {
      const isSelected = tab.dataset.certTab === target;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.toggleAttribute('focusgroupstart', isSelected);
      tab.tabIndex = isSelected ? 0 : -1;
      if (isSelected && focus) {
        tab.focus();
        tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });

    running?.cancel();
    running = null;

    panels.forEach((panel) => {
      const isMatch = panel.dataset.certPanel === target;
      if (isMatch) {
        panel.removeAttribute('hidden');
        if (!reduce && animate && prev !== target) {
          const dir = idx === 0 ? -16 : 16;
          const list = panel.querySelector<HTMLElement>('.cert-list') ?? panel;
          running = list.animate(
            [
              { opacity: 0, transform: `translateX(${dir}px)` },
              { opacity: 1, transform: 'translateX(0)' },
            ],
            { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
        }
      } else {
        panel.setAttribute('hidden', 'until-found');
      }
    });

    if (push) {
      const url = new URL(location.href);
      if (target === 'skills') url.searchParams.delete('tab');
      else url.searchParams.set('tab', target);
      history.replaceState(null, '', url);
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.certTab as CertificateTab;
      if (key) select(key, { push: true, animate: true });
    });
  });

  tablist.addEventListener('keydown', (e) => {
    const idx = tabs.findIndex((t) => t.dataset.certTab === current);
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabs.length - 1;
    if (nextIdx !== -1) {
      e.preventDefault();
      const nextKey = tabs[nextIdx]?.dataset.certTab as CertificateTab;
      if (nextKey) select(nextKey, { push: true, focus: true, animate: true });
    }
  });

  panels.forEach((panel) => {
    panel.addEventListener('beforematch', () => {
      const key = panel.dataset.certPanel as CertificateTab;
      if (key) select(key, { push: true, animate: false });
    });
  });

  select(parseCertificateTab(location.search), { push: false, animate: false });
}
