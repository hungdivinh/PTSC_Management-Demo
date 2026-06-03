/* PTSC POS — Shared interactive primitives.
   Loaded by every screen. Keep it small + dependency-free. */

/* ─── Accounts & roles ──────────────────────────────────────────────────── */
const PTSC_ACCOUNTS = {
  admin: {
    role: 'admin',
    roleLabel: 'Quản trị viên',
    name: 'Phạm Tuấn Anh',
    title: 'Phó phòng Xây lắp Hàng hải',
    avatar: 'avatar-c4',
    initials: 'TA',
    id: 'POS001202',
  },
  member: {
    role: 'member',
    roleLabel: 'Thành viên',
    name: 'Lê Nguyễn Minh Hoàng',
    title: 'Chuyên viên thiết kế đấu nối và chạy thử · Tổ Thiết Kế',
    avatar: 'avatar-c3',
    initials: 'MH',
    id: 'POS001106',
  },
};
function getRole() {
  return localStorage.getItem('PTSC_ROLE') === 'member' ? 'member' : 'admin';
}
function currentAccount() {
  return PTSC_ACCOUNTS[getRole()];
}
function isAdmin() {
  return getRole() === 'admin';
}

/* ─── i18n (bilingual VI / EN) ───────────────────────────────────────────────
   Only UI/feature chrome is translated. Personnel names, their job titles,
   task content and project names are DATA and stay as authored.
   Mechanism:
     • Any element with both data-vi and data-en gets its textContent swapped.
     • Any element with data-vi-ph / data-en-ph gets its placeholder swapped.
     • window.t(vi, en) returns the right string for JS-rendered chrome.
     • setLang() persists the choice and fires 'ptsc:langchange' so pages can
       re-render their dynamic chrome.                                          */
function getLang() {
  return localStorage.getItem('PTSC_LANG') === 'en' ? 'en' : 'vi';
}
function t(vi, en) {
  return getLang() === 'en' ? en : vi;
}
function applyLang(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-vi][data-en]').forEach((el) => {
    const val = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-vi');
    if (val != null) el.textContent = val;
  });
  document.querySelectorAll('[data-vi-ph][data-en-ph]').forEach((el) => {
    const val = lang === 'en' ? el.getAttribute('data-en-ph') : el.getAttribute('data-vi-ph');
    if (val != null) el.setAttribute('placeholder', val);
  });
  document.querySelectorAll('.lang-switch [data-lang]').forEach((b) => {
    b.classList.toggle('is-active', b.getAttribute('data-lang') === lang);
  });
}
function setLang(lang) {
  lang = lang === 'en' ? 'en' : 'vi';
  localStorage.setItem('PTSC_LANG', lang);
  applyLang(lang);
  window.dispatchEvent(new CustomEvent('ptsc:langchange', { detail: { lang } }));
}
function setupLangSwitch() {
  document.querySelectorAll('.lang-switch [data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.getAttribute('data-lang')));
  });
  applyLang(getLang());
}

// Full "viewed user" for the personal pages (My workload / My KPI),
// derived from the logged-in account so the page greeting always matches
// the user shown in the sidebar footer. Identity fields come from the
// account; member stats are enriched from the database record.
function defaultViewedUser() {
  const acct = currentAccount();
  if (acct.role === 'member') {
    const rec = ((window.PTSC_DB && window.PTSC_DB.personnel) || []).find(p => p.id === acct.id) || {};
    return {
      id: acct.id,
      name: acct.name,
      role: acct.title,
      groupId: rec.groupId || 'thiet-ke',
      groupName: rec.groupName || 'Tổ Thiết Kế',
      pct: rec.pct != null ? rec.pct : 128,
      kpi: rec.kpi != null ? rec.kpi : 92,
      avatar: acct.avatar,
      initials: acct.initials,
    };
  }
  return {
    id: acct.id,
    name: acct.name,
    role: acct.title,
    groupId: 'ban-lanh-dao',
    groupName: 'Ban Lãnh Đạo',
    pct: 80,
    kpi: 94.7,
    avatar: acct.avatar,
    initials: acct.initials,
  };
}
// Nav ids a member is allowed to see
const MEMBER_ALLOWED = new Set(['workload-canhan', 'kpi-cua-toi', 'settings', 'help']);
function canAccess(id) {
  return isAdmin() || MEMBER_ALLOWED.has(id);
}
function logout() {
  localStorage.removeItem('PTSC_ROLE');
  localStorage.removeItem('PTSC_VIEWED_USER');
  window.location.href = 'index.html';
}
// Redirect a member away from an admin-only page
function guardPage(pageId) {
  if (!canAccess(pageId)) {
    window.location.replace('workload-canhan.html');
    return false;
  }
  return true;
}

/* ─── Sidebar nav ────────────────────────────────────────────────────────── */
function renderSidebar(activeId) {
  const activeUser = currentAccount();

  const nav = [
    { id: 'workload-canhan',    href: 'workload-canhan.html',    vi: 'Công Việc', en: 'Personnel Tasks List',     icon: 'home' },
    { id: 'giao-viec',          href: 'giao-viec.html',          vi: 'Giao việc & Theo dõi', en: 'Work Assignment Status', icon: 'tasks' },
    { id: 'heatmap',            href: 'heatmap.html',            vi: 'Heatmap Workload',   en: 'Heatmap Workload',    icon: 'grid' },
    { id: 'dashboard-workload', href: 'dashboard-workload.html', vi: 'Dashboard Workload', en: 'Dashboard Workload',   icon: 'tree' },
    { id: 'cham-diem-kpi',      href: 'cham-diem-kpi.html',      vi: 'Chấm điểm KPI',      en: 'KPI scoring',     icon: 'check' },
    { id: 'kpi-cua-toi',        href: 'kpi-cua-toi.html',        vi: 'KPI của tôi',        en: 'My KPI',          icon: 'trend' },
    { id: 'dashboard-tong',     href: 'dashboard-tong.html',     vi: 'Dashboard KPI',      en: 'Dashboard KPI',        icon: 'pie' },
  ];
  const settingsNav = [
    { id: 'settings', href: 'cai-dat.html', vi: 'Cài đặt', en: 'Settings', icon: 'gear' },
    { id: 'help',     href: '#', vi: 'Trợ giúp', en: 'Help', icon: 'help' },
  ];
  const byId = Object.fromEntries(nav.map(n => [n.id, n]));
  // Sections, role-filtered (empty sections are dropped)
  const sections = [
    { label: 'Của tôi', labelEn: 'My work', ids: ['workload-canhan', 'giao-viec'] },
    { label: 'Workload', labelEn: 'Workload', ids: ['heatmap', 'dashboard-workload'] },
    { label: 'Hiệu suất · KPI', labelEn: 'Performance · KPI', ids: ['cham-diem-kpi', 'kpi-cua-toi', 'dashboard-tong'] },
  ];
  const icons = {
    home:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
    tasks: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l2 2 4-4"/><rect x="3" y="3" width="18" height="18" rx="2"/></svg>',
    grid:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    tree:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="5" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="9" y="16" width="6" height="5" rx="1"/><path d="M6 8v2a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8M12 12v4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3 8-8"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    trend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 17 9 11 13 15 21 7"/><polyline points="14 7 21 7 21 14"/></svg>',
    pie:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9"/><path d="M12 3a9 9 0 0 1 9 9h-9z"/></svg>',
    gear:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3 1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    help:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 1 1 5.8 1c0 2-3 2-3 4"/><circle cx="12" cy="17" r=".5" fill="currentColor"/></svg>',
    logout:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  };

  const renderItem = (item) => `
    <a href="${item.href}" class="sidebar-item ${item.id === activeId ? 'is-active' : ''}">
      ${icons[item.icon]}
      <span data-vi="${item.vi}" data-en="${item.en}">${getLang() === 'en' ? item.en : item.vi}</span>
      ${item.sub ? `<span class="sidebar-item-sub">${item.sub}</span>` : ''}
    </a>`;

  const sectionsHtml = sections.map(sec => {
    const items = sec.ids.filter(canAccess).map(id => byId[id]);
    if (!items.length) return '';
    return `
      <div class="sidebar-section">
        <div class="sidebar-section-label" data-vi="${sec.label}" data-en="${sec.labelEn || sec.label}">${getLang() === 'en' ? (sec.labelEn || sec.label) : sec.label}</div>
        ${items.map(renderItem).join('')}
      </div>`;
  }).join('');

  return `
    <aside class="sidebar">
      <div class="sidebar-brand">
        <img src="../../assets/ptsc-pos-logo-dark.png" alt="PTSC POS"/>
        <div class="tagline"><span class="init">P</span>rofessional <span class="init">O</span>ne-stop <span class="init">S</span>ervices</div>
      </div>
      ${sectionsHtml}
      <div class="sidebar-section" style="margin-top:auto">
        ${settingsNav.filter(canAccess).map(renderItem).join('')}
      </div>
      <div class="user-area">
        <button class="sidebar-footer" id="user-menu-trigger" aria-haspopup="true" aria-expanded="false">
          <div class="avatar ${activeUser.avatar}">${activeUser.initials}</div>
          <div class="who">
            <span class="who-name">${activeUser.name}</span>
            <span class="who-role">${activeUser.title}</span>
          </div>
          <span class="role-badge role-badge-${activeUser.role}">${isAdmin() ? 'ADMIN' : 'MEMBER'}</span>
        </button>
        <div class="user-menu" id="user-menu" role="menu">
          <div class="user-menu-head">
            <div class="avatar ${activeUser.avatar}">${activeUser.initials}</div>
            <div class="who">
              <span class="who-name">${activeUser.name}</span>
              <span class="who-sub">${activeUser.id} · ${activeUser.roleLabel}</span>
            </div>
          </div>
          <div class="user-menu-sep"></div>
          <a href="cai-dat.html" class="user-menu-item" role="menuitem">${icons.gear}<span data-vi="Cài đặt" data-en="Settings">${getLang() === 'en' ? 'Settings' : 'Cài đặt'}</span></a>
          ${isAdmin() ? `<button class="user-menu-item" role="menuitem" id="user-menu-reset">${icons.home}<span data-vi="Xem workload của tôi" data-en="View my workload">${getLang() === 'en' ? 'View my workload' : 'Xem workload của tôi'}</span></button>` : ''}
          <div class="user-menu-sep"></div>
          <button class="user-menu-item user-menu-danger" role="menuitem" onclick="logout()">${icons.logout}<span data-vi="Đăng xuất" data-en="Sign out">${getLang() === 'en' ? 'Sign out' : 'Đăng xuất'}</span></button>
        </div>
      </div>
    </aside>`;
}

/* ─── Topbar ─────────────────────────────────────────────────────────────── */
function renderTopbar(crumbs) {
  return `
    <header class="topbar">
      <nav class="crumbs">
        ${crumbs.map((c, i) => {
          const vi = (c && typeof c === 'object') ? c.vi : c;
          const en = (c && typeof c === 'object') ? c.en : c;
          const txt = getLang() === 'en' ? en : vi;
          return `
          ${i > 0 ? '<span class="sep">/</span>' : ''}
          <span class="${i === crumbs.length - 1 ? 'here' : ''}" data-vi="${vi}" data-en="${en}">${txt}</span>
        `;}).join('')}
      </nav>
      <div class="topbar-spacer"></div>
      <div class="topbar-actions">
        <button class="btn-icon btn-global-search" aria-label="Tìm kiếm">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
        </button>
        <button class="btn-icon" aria-label="Thông báo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>
        </button>
        <div class="lang-switch" role="group" aria-label="Language">
          <button class="is-active" data-lang="vi">VI</button>
          <button data-lang="en">EN</button>
        </div>
      </div>
    </header>`;
}

/* ─── Toast ──────────────────────────────────────────────────────────────── */
function ensureToastStack() {
  let s = document.getElementById('toast-stack');
  if (!s) {
    s = document.createElement('div');
    s.id = 'toast-stack';
    s.className = 'toast-stack';
    document.body.appendChild(s);
  }
  return s;
}
function showToast({ title, msg, kind = 'ok', timeout = 3800 }) {
  const stack = ensureToastStack();
  const el = document.createElement('div');
  el.className = 'toast';
  const iconMap = {
    ok:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v.01"/><path d="M11 12h1v4h1"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l10 18H2z"/><path d="M12 10v4"/><circle cx="12" cy="17" r=".5" fill="currentColor"/></svg>',
  };
  const iconClass = kind === 'info' ? 'toast-icon-info' : kind === 'warn' ? 'toast-icon-warn' : '';
  el.innerHTML = `
    <div class="toast-icon ${iconClass}">${iconMap[kind] || iconMap.ok}</div>
    <div class="toast-body">
      <div class="toast-title">${title}</div>
      ${msg ? `<div class="toast-msg">${msg}</div>` : ''}
    </div>`;
  stack.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 220);
  }, timeout);
}

/* ─── Number count-up ────────────────────────────────────────────────────── */
function countUp(el, to, { duration = 800, decimals = 0 } = {}) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = decimals ? to.toFixed(decimals).replace('.', ',') : to.toLocaleString('vi-VN');
    return;
  }
  const from = 0;
  const start = performance.now();
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const v = from + (to - from) * ease(t);
    el.textContent = decimals
      ? v.toFixed(decimals).replace('.', ',')
      : Math.round(v).toLocaleString('vi-VN');
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ─── Mount helper ───────────────────────────────────────────────────────── */
function mountShell({ active, crumbs }) {
  const root = document.getElementById('app-shell');
  if (!root) return;
  root.innerHTML = `
    ${renderSidebar(active)}
    <div class="app-content">
      ${renderTopbar(crumbs)}
      <main class="app-main" id="app-main">${root.dataset.mainContent || ''}</main>
    </div>`;
  // Move pre-defined main content
  const main = document.getElementById('app-main');
  const tpl = document.getElementById('page-content');
  if (tpl && main) main.innerHTML = tpl.innerHTML;
  
  // Initialize Global Search Overlay
  setupGlobalSearch();
  // Initialize user menu (logout / settings / reset)
  setupUserMenu();
  // Initialize language switch (VI / EN) + apply persisted choice
  setupLangSwitch();
}

/* ─── User menu (sidebar footer popover) ─────────────────────────────────── */
function setupUserMenu() {
  const trigger = document.getElementById('user-menu-trigger');
  const menu = document.getElementById('user-menu');
  if (!trigger || !menu) return;
  const closeMenu = () => { menu.classList.remove('is-open'); trigger.setAttribute('aria-expanded', 'false'); };
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = menu.classList.toggle('is-open');
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target) && !trigger.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  const reset = document.getElementById('user-menu-reset');
  if (reset) reset.addEventListener('click', () => {
    localStorage.removeItem('PTSC_VIEWED_USER');
    showToast({ title: 'Reset bộ lọc', msg: 'Quay về xem workload của tôi…', kind: 'info' });
    setTimeout(() => window.location.href = 'workload-canhan.html', 400);
  });
}

/* ─── KPI rating helper ─────────────────────────────────────────────────── */
function kpiRating(score) {
  if (score >= 90) return { label: 'Xuất sắc', cls: 'pill-rating-excellent' };
  if (score >= 80) return { label: 'Tốt', cls: 'pill-rating-good' };
  if (score >= 70) return { label: 'Khá', cls: 'pill-rating-fair' };
  if (score >= 60) return { label: 'Cần cải thiện', cls: 'pill-rating-needs' };
  return { label: 'Yếu', cls: 'pill-rating-poor' };
}

/* ─── Workload status helper ─────────────────────────────────────────────── */
function workloadStatus(pct) {
  if (pct > 110) return 'over';
  if (pct >= 100 || pct < 80) return 'warn';
  return 'ok';
}


/* ─── Global Search (Command Palette) Setup ─────────────────────────────── */
function setupGlobalSearch() {
  let overlay = document.getElementById('global-search-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'global-search-overlay';
    overlay.className = 'search-overlay';
    overlay.innerHTML = `
      <div class="search-modal">
        <div class="search-input-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
          <input type="text" id="search-modal-input" placeholder="Tìm tên nhân sự, mã số, tổ chuyên môn, gói thầu EPC..." autocomplete="off"/>
        </div>
        <div class="search-results-wrap" id="search-modal-results">
          <div style="padding: 24px; text-align: center; color: var(--fg-muted);" class="t-body-sm">
            Nhập từ khóa để tìm kiếm...
          </div>
        </div>
        <div class="search-hotkeys-footer">
          <span><kbd>↑↓</kbd> để di chuyển</span>
          <span><kbd>Enter</kbd> để chọn</span>
          <span><kbd>Esc</kbd> để đóng</span>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  const input = document.getElementById('search-modal-input');
  const resultsContainer = document.getElementById('search-modal-results');
  
  const openSearch = () => {
    overlay.classList.add('is-open');
    setTimeout(() => input.focus(), 50);
  };
  const closeSearch = () => {
    overlay.classList.remove('is-open');
    input.value = '';
  };
  
  document.querySelectorAll('.btn-global-search').forEach(b => {
    b.addEventListener('click', (e) => {
      e.preventDefault();
      openSearch();
    });
  });
  
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeSearch();
  });
  
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey && e.key.toLowerCase() === 'k') || (e.key === '/' && document.activeElement !== input)) {
      e.preventDefault();
      openSearch();
    }
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      e.preventDefault();
      closeSearch();
    }
  });

  input.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    if (!q) {
      resultsContainer.innerHTML = `
        <div style="padding: 24px; text-align: center; color: var(--fg-muted);" class="t-body-sm">
          Nhập từ khóa để tìm kiếm...
        </div>`;
      return;
    }
    
    const db = window.PTSC_DB;
    if (!db) return;
    
    // Filter personnel
    const matchedPeople = db.personnel.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.id.toLowerCase().includes(q) || 
      p.role.toLowerCase().includes(q) || 
      p.groupName.toLowerCase().includes(q)
    ).slice(0, 5);
    
    // Filter groups
    const matchedGroups = [];
    const seenGroups = new Set();
    db.personnel.forEach(p => {
      if (p.groupName.toLowerCase().includes(q) && !seenGroups.has(p.groupId)) {
        seenGroups.add(p.groupId);
        const groupMembers = db.personnel.filter(x => x.groupId === p.groupId);
        const avgWorkload = Math.round(groupMembers.reduce((s, x) => s + x.pct, 0) / groupMembers.length);
        const avgKpi = (groupMembers.reduce((s, x) => s + x.kpi, 0) / groupMembers.length).toFixed(1).replace('.', ',');
        matchedGroups.push({
          id: p.groupId,
          name: p.groupName,
          peopleCount: groupMembers.length,
          avgWorkload,
          avgKpi
        });
      }
    });
    
    // Filter projects
    const matchedProjects = db.projects.filter(pr => 
      pr.code.toLowerCase().includes(q) || 
      pr.name.toLowerCase().includes(q) || 
      pr.stage.toLowerCase().includes(q)
    ).slice(0, 3);
    
    if (matchedPeople.length === 0 && matchedGroups.length === 0 && matchedProjects.length === 0) {
      resultsContainer.innerHTML = `
        <div style="padding: 24px; text-align: center; color: var(--fg-muted);" class="t-body-sm">
          Không tìm thấy kết quả phù hợp cho "<strong>${e.target.value}</strong>".
        </div>`;
      return;
    }
    
    let html = '';
    
    if (matchedPeople.length > 0) {
      html += `<div class="search-section-title">Nhân sự (${matchedPeople.length})</div>`;
      matchedPeople.forEach(p => {
        html += `
          <div class="search-result-item" data-type="person" data-name="${p.name}">
            <div class="avatar ${p.avatar}">${p.initials}</div>
            <div style="flex:1">
              <div class="item-title">${p.name} <span class="muted" style="font-weight:400; font-size:11px;">· ${p.id}</span></div>
              <div class="item-desc">${p.role} · ${p.groupName}</div>
            </div>
            <div class="item-score">
              <span class="pill pill-${p.pct > 110 ? 'over' : p.pct >= 100 ? 'warn' : 'ok'}">Tải: ${p.pct}%</span>
              <span class="pill pill-rating-${p.kpi >= 90 ? 'excellent' : p.kpi >= 80 ? 'good' : p.kpi >= 70 ? 'fair' : 'needs'}">KPI: ${p.kpi.toString().replace('.', ',')}</span>
            </div>
          </div>
        `;
      });
    }
    
    if (matchedGroups.length > 0) {
      html += `<div class="search-section-title">Tổ chuyên môn (${matchedGroups.length})</div>`;
      matchedGroups.forEach(g => {
        html += `
          <div class="search-result-item" data-type="group" data-id="${g.id}">
            <div class="avatar avatar-c1" style="background: var(--ptsc-navy-700)">T</div>
            <div style="flex:1">
              <div class="item-title">${g.name}</div>
              <div class="item-desc">${g.peopleCount} nhân sự chuyên trách</div>
            </div>
            <div class="item-score">
              <span class="pill">Tải TB: ${g.avgWorkload}%</span>
              <span class="pill">KPI TB: ${g.avgKpi}</span>
            </div>
          </div>
        `;
      });
    }
    
    if (matchedProjects.length > 0) {
      html += `<div class="search-section-title">Dự án &amp; Công việc (${matchedProjects.length})</div>`;
      matchedProjects.forEach(pr => {
        html += `
          <div class="search-result-item" data-type="project" data-code="${pr.code}">
            <div class="avatar avatar-c2" style="background: var(--ptsc-blue-500)">PJ</div>
            <div style="flex:1">
              <div class="item-title">${pr.code} — ${pr.name}</div>
              <div class="item-desc">Phân đoạn: ${pr.stage} · Trạng thái: ${pr.status}</div>
            </div>
          </div>
        `;
      });
    }
    
    resultsContainer.innerHTML = html;
    
    document.querySelectorAll('.search-result-item').forEach(item => {
      item.addEventListener('click', () => {
        const type = item.dataset.type;
        closeSearch();
        
        if (type === 'person') {
          const name = item.dataset.name;
          const matched = db.personnel.find(x => x.name === name);
          if (matched) {
            localStorage.setItem('PTSC_VIEWED_USER', JSON.stringify(matched));
            showToast({ title: 'Đang chuyển đổi ngữ cảnh', msg: `Mở hồ sơ công việc của ${name}`, kind: 'info' });
            setTimeout(() => {
              window.location.href = 'workload-canhan.html';
            }, 500);
          }
        } else if (type === 'group') {
          const gid = item.dataset.id;
          localStorage.setItem('PTSC_ACTIVE_GROUP', gid);
          showToast({ title: 'Đang mở sơ đồ tổ', msg: `Chuyển tới Dashboard Workload`, kind: 'info' });
          setTimeout(() => {
            window.location.href = 'dashboard-workload.html';
          }, 500);
        } else if (type === 'project') {
          showToast({ title: 'Đang tìm gói thầu', msg: `Chuyển tới danh sách Giao việc`, kind: 'info' });
          setTimeout(() => {
            window.location.href = 'giao-viec.html';
          }, 500);
        }
      });
    });
  });
}

/* ─── "Giao việc mới" modal (shared across screens) ──────────────────────── */
function openAssignTaskModal(opts = {}) {
  let overlay = document.getElementById('assign-overlay');
  if (overlay) { overlay.classList.add('is-open'); return; }

  const people = (window.PTSC_DB && window.PTSC_DB.personnel ? window.PTSC_DB.personnel : []);
  // Unique teams (Tổ nhóm) derived from personnel
  const groupMap = new Map();
  people.forEach(p => {
    if (p.groupId && !groupMap.has(p.groupId)) {
      groupMap.set(p.groupId, { value: p.groupId, label: p.groupName || p.groupShort || p.groupId, count: 0 });
    }
    if (p.groupId) groupMap.get(p.groupId).count++;
  });
  const groups = [...groupMap.values()]
    .sort((a, b) => a.label.localeCompare(b.label, 'vi'))
    .map(g => ({ value: g.value, label: `${g.label} · ${g.count} người` }));
  const projects = [
    { value: 'EPC-CDU', label: 'EPC-CDU · Cụm công nghệ CDU' },
    { value: 'TNHA', label: 'TNHA · Giàn nhà ở' },
    { value: 'VP-Bidding', label: 'VP-Bidding · Đấu thầu / FEED' },
    { value: '__new__', label: '+ Tạo dự án mới…' },
  ];
  // Nhóm phân loại công việc (giống tab Chấm điểm KPI)
  const workTypes = [
    { value: 'project', label: 'Project' },
    { value: 'bidding', label: 'Bidding' },
    { value: 'support', label: 'Support' },
  ];
  // Danh mục — cấu hình sau ở Cài đặt
  const categories = [
    { value: '__settings__', label: 'Chưa có danh mục · cấu hình ở Cài đặt' },
  ];
  const priorities = [
    { value: 'high', label: 'Cao' },
    { value: 'medium', label: 'Trung bình' },
    { value: 'low', label: 'Thấp' },
  ];

  // Generic custom dropdown (avoids native <select> popup mis-positioning)
  function dd(id, placeholder, items, align) {
    return `
      <div class="menu-wrap dd" id="${id}-wrap" data-value="">
        <button type="button" class="select dd-trigger" id="${id}-btn">
          <span class="dd-label is-placeholder">${placeholder}</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
        </button>
        <div class="menu-pop dd-pop${align === 'right' ? ' dd-pop-right' : ''}" id="${id}-pop" role="listbox">
          ${items.map(it => `<div class="menu-item" data-value="${it.value}" data-label="${(it.short || it.label).replace(/"/g,'&quot;')}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="opacity:0"><path d="M5 13l4 4L19 7"/></svg>
            ${it.label}
          </div>`).join('')}
        </div>
      </div>`;
  }

  overlay = document.createElement('div');
  overlay.id = 'assign-overlay';
  overlay.className = 'assign-overlay';
  overlay.innerHTML = `
    <div class="assign-modal" role="dialog" aria-modal="true" aria-label="Giao việc mới">
      <div class="assign-head">
        <div>
          <div class="t-overline" style="color: var(--ptsc-navy-700)">${opts.lockPerson ? 'Tự giao việc' : 'Giao việc mới'}</div>
          <div class="t-h3" style="font-size: var(--fs-20); margin-top: 4px">${opts.lockPerson ? 'Tạo đầu việc cho chính bạn' : 'Tạo &amp; phân công đầu việc'}</div>
        </div>
        <button class="btn-icon" id="assign-close" aria-label="Đóng">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <div class="assign-body">
        <div>
          <label class="field-label" for="assign-title">Tên đầu việc</label>
          <input class="input" id="assign-title" placeholder="VD: Soát xét bản vẽ bố trí thiết bị cụm CDU" autocomplete="off"/>
        </div>
        <div class="assign-grid">
          <div>
            <label class="field-label">Nhóm</label>
            ${dd('assign-worktype', 'Chọn nhóm', workTypes)}
          </div>
          <div>
            <label class="field-label">Danh mục</label>
            ${dd('assign-cat', 'Chọn danh mục', categories)}
          </div>
        </div>
        <div>
          <label class="field-label" id="assign-person-label">Nhân sự cần giao</label>
          <div class="menu-wrap person-dd" id="assign-person-wrap" data-value="">
            <div class="combo-input-wrap">
              <svg class="combo-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
              <input type="text" class="input combo-input" id="assign-person-search" placeholder="Gõ tên, chức danh hoặc mã NV…" autocomplete="off"/>
              <button type="button" class="combo-clear" id="assign-person-clear" aria-label="Xoá" hidden>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
              </button>
            </div>
            <div class="menu-pop person-pop" id="assign-person-pop" role="listbox">
              <div class="person-list" id="assign-person-list"></div>
            </div>
          </div>
        </div>
        <div class="assign-grid">
          <div>
            <label class="field-label">Dự án</label>
            ${dd('assign-proj', 'Chọn dự án', projects)}
          </div>
          <div>
            <label class="field-label">Tổ nhóm <span class="field-hint">· tự điền theo nhân sự</span></label>
            ${dd('assign-group', 'Tự điền / lọc', groups)}
          </div>
        </div>
        <div class="assign-grid">
          <div>
            <label class="field-label">Mức ưu tiên</label>
            ${dd('assign-pri', 'Chọn mức', priorities)}
          </div>
          <div>
            <label class="field-label" for="assign-est">Ước lượng (giờ)</label>
            <input class="input" type="number" min="0" step="0.5" id="assign-est" placeholder="VD: 8"/>
          </div>
        </div>
        <div class="assign-grid">
          <div>
            <label class="field-label" for="assign-deadline">Hạn chót</label>
            <input class="input" type="date" id="assign-deadline"/>
          </div>
          <div>
            <label class="field-label" for="assign-share">% phụ trách</label>
            <input class="input" type="number" min="0" max="100" step="10" value="100" id="assign-share"/>
          </div>
        </div>
        <div>
          <label class="field-label" for="assign-note">Mô tả / ghi chú</label>
          <textarea class="textarea" id="assign-note" placeholder="Phạm vi công việc, yêu cầu bàn giao, tài liệu liên quan…"></textarea>
        </div>
      </div>
      <div class="assign-foot">
        <div class="row gap-4" style="align-items:center">
          ${opts.lockPerson ? '' : `
          <label class="assign-mail" title="Khi bật, ô nhân sự bên trên là NGƯỜI GIAO việc. Khi tắt, người giao là chủ tài khoản.">
            <input type="checkbox" id="assign-self"/>
            <span class="assign-mail-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></span>
            <span class="assign-mail-label">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="15" height="15"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/></svg>
              Tự giao việc
            </span>
          </label>`}
          <label class="assign-mail">
            <input type="checkbox" id="assign-notify" checked/>
            <span class="assign-mail-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg></span>
            <span class="assign-mail-label">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="15" height="15"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
              T.báo Mail
            </span>
          </label>
        </div>
        <div class="row gap-2">
          <button class="btn btn-secondary" id="assign-cancel">Huỷ</button>
          <button class="btn btn-primary" id="assign-submit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>
            Giao việc
          </button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const close = () => {
    overlay.classList.remove('is-open');
    setTimeout(() => overlay.remove(), 220);
  };

  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.querySelector('#assign-close').addEventListener('click', close);
  overlay.querySelector('#assign-cancel').addEventListener('click', close);
  document.addEventListener('keydown', function escClose(e) {
    if (e.key === 'Escape' && document.getElementById('assign-overlay')) { close(); document.removeEventListener('keydown', escClose); }
  });

  // Wire custom dropdowns
  overlay.querySelectorAll('.menu-wrap.dd').forEach(wrap => {
    const btn = wrap.querySelector('.dd-trigger');
    const pop = wrap.querySelector('.menu-pop');
    const label = wrap.querySelector('.dd-label');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      overlay.querySelectorAll('.menu-pop.is-open').forEach(p => { if (p !== pop) p.classList.remove('is-open'); });
      pop.classList.toggle('is-open');
    });
    function selectItem(m) {
      pop.querySelectorAll('.menu-item').forEach(x => {
        x.classList.remove('is-active');
        const ic = x.querySelector('svg'); if (ic) ic.style.opacity = '0';
      });
      m.classList.add('is-active');
      const ic = m.querySelector('svg'); if (ic) ic.style.opacity = '1';
      wrap.dataset.value = m.dataset.value;
      label.textContent = m.dataset.label;
      label.classList.remove('is-placeholder');
      pop.classList.remove('is-open');
    }
    pop.querySelectorAll('.menu-item').forEach(m => {
      m.addEventListener('click', () => {
        // Special: "Tạo dự án mới" → inline create
        if (wrap.id === 'assign-proj-wrap' && m.dataset.value === '__new__') {
          pop.classList.remove('is-open');
          const name = window.prompt('Nhập tên dự án mới:');
          if (name && name.trim()) {
            const val = name.trim();
            const createRow = pop.querySelector('[data-value="__new__"]');
            const node = document.createElement('div');
            node.className = 'menu-item';
            node.dataset.value = val;
            node.dataset.label = val;
            node.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="opacity:0"><path d="M5 13l4 4L19 7"/></svg>' + val;
            pop.insertBefore(node, createRow);
            node.addEventListener('click', () => selectItem(node));
            selectItem(node);
          }
          return;
        }
        selectItem(m);
      });
    });
  });
  overlay.addEventListener('click', (e) => {
    if (!e.target.closest('.menu-wrap.dd') && !e.target.closest('.person-dd')) {
      overlay.querySelectorAll('.menu-pop.is-open').forEach(p => p.classList.remove('is-open'));
    }
  });

  // ── Typeable person combobox, displays "Họ tên · Chức danh · Mã NV" ──
  const personWrap = overlay.querySelector('#assign-person-wrap');
  const personPop = overlay.querySelector('#assign-person-pop');
  const personSearch = overlay.querySelector('#assign-person-search');
  const personListEl = overlay.querySelector('#assign-person-list');
  const personClear = overlay.querySelector('#assign-person-clear');
  const groupWrap = overlay.querySelector('#assign-group-wrap');
  const groupLabelEl = groupWrap.querySelector('.dd-label');

  function setGroup(gid, gname) {
    groupWrap.dataset.value = gid || '';
    groupWrap.querySelectorAll('.menu-item').forEach(x => {
      const on = x.dataset.value === gid;
      x.classList.toggle('is-active', on);
      const ic = x.querySelector('svg'); if (ic) ic.style.opacity = on ? '1' : '0';
    });
    if (gid) {
      groupLabelEl.textContent = gname;
      groupLabelEl.classList.remove('is-placeholder');
    } else {
      groupLabelEl.textContent = 'Tự điền / lọc';
      groupLabelEl.classList.add('is-placeholder');
    }
  }

  function renderPersonList() {
    const q = (personSearch.value || '').trim().toLowerCase();
    const gid = groupWrap.dataset.value;
    const sel = personWrap.dataset.value;
    const list = people.filter(p => {
      if (gid && p.groupId !== gid) return false;
      if (!q) return true;
      return (p.name + ' ' + (p.id || '') + ' ' + (p.role || '') + ' ' + (p.groupName || '')).toLowerCase().includes(q);
    }).slice(0, 60);
    if (!list.length) {
      personListEl.innerHTML = `<div class="person-empty">Không tìm thấy nhân sự phù hợp</div>`;
      return;
    }
    personListEl.innerHTML = list.map(p => `
      <div class="person-item${sel === p.id ? ' is-active' : ''}" data-value="${p.id}" data-name="${p.name.replace(/"/g,'&quot;')}" data-role="${(p.role || '').replace(/"/g,'&quot;')}" data-gid="${p.groupId || ''}" data-gname="${(p.groupName || '').replace(/"/g,'&quot;')}" role="option">
        <div class="avatar avatar-sm ${p.avatar || 'avatar-c1'}">${p.initials || ''}</div>
        <div class="person-meta">
          <div class="person-name">${p.name}</div>
          <div class="person-role">${p.role || '—'} · <span class="tnum">${p.id}</span></div>
        </div>
        <svg class="person-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>
      </div>`).join('');
    personListEl.querySelectorAll('.person-item').forEach(it => {
      it.addEventListener('click', () => {
        personWrap.dataset.value = it.dataset.value;
        // Display: Họ và tên · Chức danh · Mã NV
        personSearch.value = `${it.dataset.name} · ${it.dataset.role || '—'} · ${it.dataset.value}`;
        personClear.hidden = false;
        if (it.dataset.gid) setGroup(it.dataset.gid, it.dataset.gname);
        personPop.classList.remove('is-open');
      });
    });
  }

  function openPersonPop() {
    overlay.querySelectorAll('.menu-pop.is-open').forEach(p => { if (p !== personPop) p.classList.remove('is-open'); });
    personPop.classList.add('is-open');
    renderPersonList();
  }
  personSearch.addEventListener('focus', openPersonPop);
  personSearch.addEventListener('click', (e) => { e.stopPropagation(); openPersonPop(); });
  personSearch.addEventListener('input', () => {
    // typing invalidates a prior selection
    personWrap.dataset.value = '';
    personClear.hidden = personSearch.value.length === 0;
    if (!personPop.classList.contains('is-open')) personPop.classList.add('is-open');
    renderPersonList();
  });
  personClear.addEventListener('click', (e) => {
    e.stopPropagation();
    personSearch.value = '';
    personWrap.dataset.value = '';
    personClear.hidden = true;
    renderPersonList();
    personSearch.focus();
  });

  // ── "Tự giao việc": ô nhân sự đổi vai trò assignee ⇄ assigner ──
  const selfChk = overlay.querySelector('#assign-self');
  const personLabelEl = overlay.querySelector('#assign-person-label');
  if (selfChk && personLabelEl) {
    selfChk.addEventListener('change', () => {
      if (selfChk.checked) {
        personLabelEl.textContent = 'Nhân sự giao việc';
        personSearch.placeholder = 'Gõ tên người giao việc…';
      } else {
        personLabelEl.textContent = 'Nhân sự cần giao';
        personSearch.placeholder = 'Gõ tên, chức danh hoặc mã NV…';
      }
    });
  }

  // Choosing a Tổ nhóm filters the person list (and resets a mismatched person)
  groupWrap.querySelectorAll('.menu-item').forEach(m => {
    m.addEventListener('click', () => {
      const pid = personWrap.dataset.value;
      const chosen = pid ? people.find(p => p.id === pid) : null;
      if (chosen && chosen.groupId !== m.dataset.value) {
        personWrap.dataset.value = '';
        personSearch.value = '';
        personClear.hidden = true;
      }
      renderPersonList();
    });
  });

  // Submit
  overlay.querySelector('#assign-submit').addEventListener('click', () => {
    const title = overlay.querySelector('#assign-title').value.trim();
    const projWrap = overlay.querySelector('#assign-proj-wrap');
    const groupWrapEl = overlay.querySelector('#assign-group-wrap');
    const personWrapEl = overlay.querySelector('#assign-person-wrap');
    const notify = overlay.querySelector('#assign-notify').checked;
    const chosen = personWrapEl.dataset.value ? people.find(p => p.id === personWrapEl.dataset.value) : null;
    if (!title) { overlay.querySelector('#assign-title').focus(); return; }
    if (!projWrap.dataset.value || projWrap.dataset.value === '__new__' || !groupWrapEl.dataset.value || !personWrapEl.dataset.value) {
      showToast({ title: 'Thiếu thông tin', msg: 'Vui lòng chọn dự án, tổ nhóm và nhân sự cần giao.', kind: 'warn' });
      return;
    }
    close();
    const selfAssign = overlay.querySelector('#assign-self') ? overlay.querySelector('#assign-self').checked : false;
    const ownerName = opts.assigner || (typeof currentAccount === 'function' ? currentAccount().name : 'Bạn');
    const assignerName = selfAssign ? (chosen ? chosen.name : ownerName) : ownerName;
    showToast({
      title: 'Đã giao việc',
      msg: selfAssign
        ? `"${title}" · người giao: ${chosen ? chosen.name : ''} · ${projWrap.dataset.value}${notify ? ' · đã gửi mail' : ''}`
        : `"${title}" → ${chosen ? chosen.name : ''} · ${projWrap.dataset.value}${notify ? ' · đã gửi mail' : ''}`,
      kind: 'ok'
    });
    if (typeof opts.onCreated === 'function') {
      opts.onCreated({
        title,
        proj: projWrap.dataset.value,
        workType: overlay.querySelector('#assign-worktype-wrap').dataset.value || '',
        category: overlay.querySelector('#assign-cat-wrap').dataset.value || '',
        groupId: groupWrapEl.dataset.value,
        personId: personWrapEl.dataset.value,
        personName: chosen ? chosen.name : '',
        selfAssign,
        assigner: assignerName,
        notify,
        priority: overlay.querySelector('#assign-pri-wrap').dataset.value || 'medium',
        est: parseFloat(overlay.querySelector('#assign-est').value) || 0,
      });
    }
  });

  requestAnimationFrame(() => overlay.classList.add('is-open'));
  setTimeout(() => overlay.querySelector('#assign-title').focus(), 100);
}
