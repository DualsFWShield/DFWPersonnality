/**
 * dfws-bridge.js — DFWS-Core Integration Bridge for DFWPersona
 */

const CDN_BASE = (typeof window !== 'undefined' && window.__DFWS_CDN_BASE__)
  ? String(window.__DFWS_CDN_BASE__).replace(/\/+$/, '')
  : 'https://ui.dualsfwshield.be/DFWS-Core';

const [{ DFWSEngine }, { DFWSShell }] = await Promise.all([
  import(`${CDN_BASE}/js/dfws-engine.js`),
  import(`${CDN_BASE}/js/dfws-shell.js`)
]);

function syncPersonaTheme(state) {
  if (!state) return;
  const isDark = state.scheme !== 'light';
  document.body?.classList.toggle('dark-mode', isDark);
  const toggleBtn = document.getElementById('theme-toggle');
  if (toggleBtn) {
    toggleBtn.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
  }
}

const initialState = DFWSEngine.init({
  appId: 'dfwpersona',
  defaultStyle: 'liquid-glass',
  defaultPreset: 'iris-void',
  accentColor: '#EC4899',
  syncHubUrl: `${CDN_BASE}/sync-hub.html`
});

syncPersonaTheme(initialState);

DFWSShell.init({
  appId: 'dfwpersona',
  registryUrl: `${CDN_BASE}/apps-registry.json`
});

DFWSEngine.registerGlassTargets([
  { selector: '.main-header', kind: 'topbar', depth: 11, strength: 56, chromaticAberration: 3, blur: 2.5, saturate: 1.78, brightness: 1.06 }
]);

const navContainer = document.querySelector('.nav-container');
if (navContainer) {
  DFWSShell.attachSlidingPill(navContainer, { itemSelector: '.nav-btn', activeClass: 'active', pillClass: 'dfws-nav-pill' });
}
const typesTabs = document.querySelector('.types-tabs');
if (typesTabs) {
  DFWSShell.attachSlidingPill(typesTabs, { itemSelector: '.tab-btn', activeClass: 'active', pillClass: 'dfws-sliding-pill' });
}

const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
  themeToggle.addEventListener('click', (e) => {
    e.stopImmediatePropagation();
    const cur = DFWSEngine.getState();
    DFWSEngine.setPreset(cur.scheme === 'light' ? 'iris-void' : 'light');
  }, true);
}

DFWSEngine.onChange(syncPersonaTheme);

document.getElementById('btn-dfwpersona-switcher')?.addEventListener('click', () => {
  DFWSShell.openAppSwitcher();
});

document.getElementById('btn-dfwpersona-appearance')?.addEventListener('click', () => {
  const overlay = DFWSShell.openModal({
    title: 'Apparence & Thème DFWPersona',
    content: '<div id="dfwpersona-dfws-panel"></div>',
    footer: '<button type="button" class="dfws-btn dfws-btn--primary dfws-btn--sm" data-dfws-modal-close>Fermer</button>',
    size: 'lg'
  });
  const mount = overlay?.querySelector('#dfwpersona-dfws-panel');
  if (mount) {
    DFWSEngine.renderSettingsPanel(mount, {
      onToast: (msg, type) => DFWSShell.toast(msg, { type })
    });
  }
});
