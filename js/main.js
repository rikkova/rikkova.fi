(function () {
  const root = document.documentElement;
  const themeToggle = document.querySelector('[data-theme-toggle]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function updateThemeButton() {
    const dark = root.dataset.theme !== 'light';
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    themeToggle.innerHTML = dark
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z"/></svg>';
  }
  if (themeToggle) {
    themeToggle.hidden = false;
    updateThemeButton();
    themeToggle.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      updateThemeButton();
      try { localStorage.setItem('theme', root.dataset.theme); } catch (_) { /* Optional persistence. */ }
    });
  }

  const menu = document.querySelector('#mobile-nav');
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  const menuClose = document.querySelector('.mobile-menu-close');
  const desktop = window.matchMedia('(min-width: 821px)');
  if (menu && menuToggle && menuClose && typeof menu.showModal === 'function') {
    const header = document.querySelector('.header');
    let previousOverflow = '';
    function closeMenu(restoreFocus = true) {
      if (!menu.open) return;
      menu.close();
      document.body.style.overflow = previousOverflow;
      menuToggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus && !desktop.matches) menuToggle.focus();
    }
    menuToggle.addEventListener('click', () => {
      previousOverflow = document.body.style.overflow;
      menu.showModal();
      document.body.style.overflow = 'hidden';
      menuToggle.setAttribute('aria-expanded', 'true');
      menuClose.focus();
    });
    menuClose.addEventListener('click', () => closeMenu());
    menu.addEventListener('cancel', event => { event.preventDefault(); closeMenu(); });
    menu.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const controls = [...menu.querySelectorAll('button, a[href]')];
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      closeMenu(false);
      const href = link.getAttribute('href');
      if (href.startsWith('#')) {
        const target = document.getElementById(href.slice(1));
        if (target) {
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }
      }
    }));
    desktop.addEventListener('change', () => {
      if (desktop.matches && menu.open) {
        closeMenu(false);
        header.querySelector('.brand').focus({ preventScroll: true });
      }
    });
    menuToggle.hidden = false;
    header.classList.add('nav-ready');
  }

  // Never hide content in CSS: entrance motion runs only after initialization.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (!reducedMotion.matches && entry.target.animate) {
          entry.target.animate([
            { opacity: 0.75, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ], { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)' });
        }
      });
    }, { threshold: 0 });
    document.querySelectorAll('.reveal').forEach(el => { if (!el.closest('.hero')) observer.observe(el); });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) document.getAnimations().forEach(animation => animation.cancel());
    });
  }

  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections = navLinks.map(link => document.getElementById(link.hash.slice(1)));
  const topLink = document.querySelector('.back-to-top');
  let scrollFrame = false;
  function updateScrollState() {
    scrollFrame = false;
    const reference = window.scrollY + (document.querySelector('.header')?.offsetHeight || 72) + 120;
    let current = -1;
    sections.forEach((section, index) => { if (section && section.offsetTop <= reference) current = index; });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) current = sections.length - 1;
    navLinks.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (topLink) topLink.classList.toggle('visible', window.scrollY > window.innerHeight);
  }
  function scheduleScrollState() {
    if (!scrollFrame) { scrollFrame = true; requestAnimationFrame(updateScrollState); }
  }
  window.addEventListener('scroll', scheduleScrollState, { passive: true });
  window.addEventListener('resize', scheduleScrollState);
  window.addEventListener('pageshow', updateScrollState);
  updateScrollState();

  document.querySelectorAll('.ctc-copy').forEach(button => {
    button.hidden = false;
    let timer;
    button.addEventListener('click', async () => {
      const status = document.getElementById('copy-status');
      const label = button.querySelector('.ctc-copy-text');
      let copied = false;
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        copied = true;
      } catch (_) {
        const field = document.createElement('textarea');
        field.value = button.dataset.copy;
        field.className = 'clipboard-fallback';
        document.body.appendChild(field);
        field.select();
        try { copied = document.execCommand('copy'); } catch (_) { /* Report failure below. */ }
        field.remove();
        button.focus({ preventScroll: true });
      }
      label.textContent = copied ? 'Copied' : 'Try again';
      if (status) status.textContent = copied ? 'Email address copied.' : 'Could not copy. Select the email address to copy it manually.';
      clearTimeout(timer);
      timer = setTimeout(() => { label.textContent = 'Copy'; }, 2500);
    });
  });
})();
