/**
 * MelodyFlow — Core Shared Interactions & UI Script
 * Pure Vanilla JavaScript — Zero External Libraries
 */

(function () {
  // Toast notification system
  window.showToast = function (message) {
    let toast = document.getElementById('globalToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'globalToast';
      toast.className = 'toast-notification';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  };

  // Mobile sidebar drawer (with dimmed scrim, Esc to close, scroll lock)
  function initMobileDrawer() {
    const toggleBtn = document.getElementById('mobileMenuToggle');
    const sidebar = document.querySelector('.sidebar');
    if (!toggleBtn || !sidebar) return;

    const scrim = document.createElement('div');
    scrim.className = 'sidebar-scrim';
    document.body.appendChild(scrim);

    function setOpen(open) {
      sidebar.classList.toggle('mobile-open', open);
      scrim.classList.toggle('show', open);
      document.body.style.overflow = open ? 'hidden' : '';
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(!sidebar.classList.contains('mobile-open'));
    });
    scrim.addEventListener('click', () => setOpen(false));
    sidebar.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 860) setOpen(false); });
  }

  // Frosted top bar gets a hairline once the page scrolls
  function initHeaderScroll() {
    const bar = document.querySelector('.top-nav-bar');
    if (!bar) return;
    const update = () => bar.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // Gentle scroll-reveal for the main blocks on each page
  function initScrollReveal() {
    const main = document.querySelector('.main-content');
    if (!main || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const targets = Array.from(main.children).filter(el =>
      !el.classList.contains('top-nav-bar') && !el.matches('script, style')
    );
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    targets.forEach((el, i) => {
      el.classList.add('js-reveal');
      el.style.setProperty('--reveal-delay', Math.min(i * 60, 240) + 'ms');
      io.observe(el);
    });
  }

  // Modals system
  window.openModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('open');
    }
  };

  window.closeModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('open');
    }
  };

  // SVG Line Chart for Page 1: Platform Growth / Analytics
  function initPlatformGrowthChart() {
    const svg = document.getElementById('growthChartSvg');
    if (!svg) return;

    // Data points: Sep 1, Sep 8, Sep 15, Sep 22, Today
    // Points along [0..1000] width and [0..260] height
    const points = [
      { x: 40, y: 220, label: 'Sep 1' },
      { x: 260, y: 200, label: 'Sep 8' },
      { x: 490, y: 205, label: 'Sep 15' },
      { x: 740, y: 175, label: 'Sep 22' },
      { x: 960, y: 40, label: 'Today' }
    ];

    // Build smooth cubic bezier curve
    // SVG path string
    const d = `M ${points[0].x} ${points[0].y} ` +
              `C 150 220, 200 200, ${points[1].x} ${points[1].y} ` +
              `C 330 200, 420 210, ${points[2].x} ${points[2].y} ` +
              `C 580 200, 660 180, ${points[3].x} ${points[3].y} ` +
              `C 820 170, 890 60, ${points[4].x} ${points[4].y}`;

    const fillD = `${d} L 960 260 L 40 260 Z`;

    svg.innerHTML = `
      <defs>
        <linearGradient id="chartFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ec005d" stop-opacity="0.45"/>
          <stop offset="60%" stop-color="#ec005d" stop-opacity="0.12"/>
          <stop offset="100%" stop-color="#ec005d" stop-opacity="0"/>
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over"/>
        </filter>
      </defs>
      <!-- Background subtle grid lines -->
      <line x1="40" y1="60" x2="960" y2="60" stroke="#241a15" stroke-dasharray="4,4"/>
      <line x1="40" y1="120" x2="960" y2="120" stroke="#241a15" stroke-dasharray="4,4"/>
      <line x1="40" y1="180" x2="960" y2="180" stroke="#241a15" stroke-dasharray="4,4"/>
      <line x1="40" y1="240" x2="960" y2="240" stroke="#241a15" stroke-dasharray="4,4"/>
      
      <!-- Gradient Fill under the curve -->
      <path d="${fillD}" fill="url(#chartFillGrad)"/>

      <!-- Spline Stroke -->
      <path d="${d}" fill="none" stroke="#ec005d" stroke-width="4" stroke-linecap="round" filter="url(#glow)"/>

      <!-- Marker points -->
      <circle cx="650" cy="190" r="5" fill="#ec005d" stroke="#ffffff" stroke-width="2"/>
      <circle cx="960" cy="40" r="6" fill="#ec005d" stroke="#ffffff" stroke-width="2.5"/>
    `;
  }

  // Client-side search for Content Management (Page 5)
  function initContentSearch() {
    const searchInput = document.getElementById('contentSearchInput');
    const tableRows = document.querySelectorAll('#contentTableBody tr');
    if (!searchInput || !tableRows.length) return;

    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      tableRows.forEach(row => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(q) ? '' : 'none';
      });
    });
  }

  // User management filters (Page 6)
  function initUserManagement() {
    const searchInput = document.getElementById('userSearchInput');
    const filterPills = document.querySelectorAll('.filter-pill[data-role]');
    const userCards = document.querySelectorAll('.user-card');

    let currentRole = 'all';

    function filterUsers() {
      const q = searchInput ? searchInput.value.toLowerCase().trim() : '';
      userCards.forEach(card => {
        const role = card.getAttribute('data-role') || '';
        const text = card.textContent.toLowerCase();
        const roleMatches = currentRole === 'all' || role.toLowerCase() === currentRole;
        const textMatches = !q || text.includes(q);

        card.style.display = (roleMatches && textMatches) ? '' : 'none';
      });
    }

    if (filterPills) {
      filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
          filterPills.forEach(p => p.classList.remove('active'));
          pill.classList.add('active');
          currentRole = pill.getAttribute('data-role').toLowerCase();
          filterUsers();
        });
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', filterUsers);
    }
  }

  // Settings Save changes feedback (Page 10)
  function initSettingsForm() {
    const saveBtn = document.getElementById('saveSettingsBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.showToast('✓ Platform preferences saved successfully!');
      });
    }
  }

  // Generic Button Handlers (Add Track, Add User, Upgrade Plan, Logout)
  function initCommonActions() {
    // Upgrade plan buttons
    document.querySelectorAll('.btn-upgrade-plan, [data-action="upgrade"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.showToast('MelodyFlow Pro: Unlimited streams & high-fidelity audio!');
      });
    });

    // Logout
    document.querySelectorAll('[data-action="logout"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.MelodyAuth) {
          window.showToast('Signing you out…');
          setTimeout(window.MelodyAuth.logout, 400);
        } else {
          window.showToast('Logged out of MelodyFlow demo session.');
        }
      });
    });

    // Add track demo
    const addTrackBtn = document.getElementById('addTrackBtn');
    if (addTrackBtn) {
      addTrackBtn.addEventListener('click', () => {
        window.openModal('addTrackModal');
      });
    }

    // Add user demo
    const addUserBtn = document.getElementById('addUserBtn');
    if (addUserBtn) {
      addUserBtn.addEventListener('click', () => {
        window.openModal('addUserModal');
      });
    }

    // Mood pills on Discover page
    document.querySelectorAll('.mood-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.mood-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        window.showToast(`Browsing Mood: ${pill.textContent.trim()}`);
      });
    });

    // Search page category chips
    document.querySelectorAll('.search-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.search-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        window.showToast(`Category: ${chip.textContent.trim()}`);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    });

    // Close modal on backdrop click
    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('open');
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMobileDrawer();
    initHeaderScroll();
    initScrollReveal();
    initPlatformGrowthChart();
    initContentSearch();
    initUserManagement();
    initSettingsForm();
    initCommonActions();
  });
})();
