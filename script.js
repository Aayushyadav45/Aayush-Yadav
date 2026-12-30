/* ==========================================================================
   Portfolio Scripts - Aayush Kumar Yadav
   Strictly XSS-safe (no innerHTML / inline handlers / eval / console.log)
   ========================================================================== */

(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const EMAIL = 'aayush' + 'yadav2051' + '@gmail.com';
  const REDUCED_MOTION_QUERY = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  const prefersReducedMotion = () =>
    Boolean(REDUCED_MOTION_QUERY && REDUCED_MOTION_QUERY.matches);

  /* ------------------------------------------------------------------------
     Footer Year & Dynamic Email Links (reduces static HTML email scraping)
     ------------------------------------------------------------------------ */
  const yearEl = $('#yr');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  $$('.email-link').forEach((link) => {
    link.setAttribute('href', 'mailto:' + EMAIL);
    link.textContent = EMAIL;
    link.setAttribute('aria-label', 'Email ' + EMAIL);
  });

  const copyEmailBtn = $('#copy');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
        show('Email copied.');
      } catch {
        show('Copy failed. Email: ' + EMAIL);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Theme & Accent Preferences (allowlisted localStorage access)
     ------------------------------------------------------------------------ */
  function getPreference(key, allowedValues) {
    try {
      const value = localStorage.getItem(key);
      return allowedValues.includes(value) ? value : null;
    } catch {
      return null;
    }
  }

  function savePreference(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      show('Preference changed for this visit but could not be saved.');
    }
  }

  const savedTheme = getPreference('theme', ['dark', 'light']);
  const savedAccent = getPreference('accent', ['violet', 'cyan', 'lime']);
  if (savedTheme) root.dataset.theme = savedTheme;
  if (savedAccent) root.dataset.accent = savedAccent;

  const themeBtn = $('#theme');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = theme;
      savePreference('theme', theme);
    });
  }

  const accents = ['violet', 'cyan', 'lime'];
  const accentBtn = $('#accent');
  if (accentBtn) {
    accentBtn.addEventListener('click', () => {
      const index = accents.indexOf(root.dataset.accent);
      const accent = accents[(index + 1) % accents.length];
      root.dataset.accent = accent;
      savePreference('accent', accent);
    });
  }

  /* ------------------------------------------------------------------------
     Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toast = $('#toast');
  let toastTimer = null;

  function show(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      toastTimer = null;
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     Smooth Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const menu = $('#menu');
  const burger = $('#burger');

  const headerEl = $('.site-header');

  function setMenuOpen(isOpen) {
    if (!menu || !burger) return;
    if (isOpen && headerEl) headerEl.classList.remove('is-hidden');
    menu.classList.toggle('is-open', isOpen);
    menu.setAttribute('aria-hidden', String(!isOpen));
    menu.inert = !isOpen;
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }

  if (burger && menu) {
    setMenuOpen(false);

    burger.addEventListener('click', (event) => {
      event.stopPropagation();
      setMenuOpen(!menu.classList.contains('is-open'));
    });

    $$('#menu a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
      if (
        menu.classList.contains('is-open') &&
        !menu.contains(event.target) &&
        event.target !== burger
      ) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Spy, GPU Progress Bar & Back-to-Top Button
     ------------------------------------------------------------------------ */
  const navLinks = $$('.nav a');
  const sections = $$('main section');

  if (navLinks.length && sections.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              link.classList.toggle(
                'active',
                link.getAttribute('href') === '#' + entry.target.id
              );
            });
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  const progressBar = $('#bar');
  const topBtn = $('#top-btn');
  let scrollTicking = false;
  let lastScrollY = window.scrollY || root.scrollTop || 0;

  function updateScrollUI() {
    scrollTicking = false;
    const total = root.scrollHeight - root.clientHeight;
    const scrollTop = Math.max(0, window.scrollY || root.scrollTop || 0);
    const ratio = total > 0 ? Math.min(1, scrollTop / total) : 0;

    if (progressBar) {
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
    if (topBtn) {
      topBtn.classList.toggle('show', scrollTop > 400);
    }

    if (headerEl) {
      const menuIsOpen = Boolean(menu && menu.classList.contains('is-open'));
      const delta = scrollTop - lastScrollY;

      if (menuIsOpen || scrollTop < 80) {
        headerEl.classList.remove('is-hidden');
      } else if (delta > 6) {
        headerEl.classList.add('is-hidden');
      } else if (delta < -6) {
        headerEl.classList.remove('is-hidden');
      }
    }

    lastScrollY = scrollTop;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });
    });
  }

  /* ------------------------------------------------------------------------
     Smooth Scroll Reveal (progressive enhancement)
     ------------------------------------------------------------------------ */
  const revealTargets = $$('.reveal');
  if (revealTargets.length) {
    if ('IntersectionObserver' in window && !prefersReducedMotion()) {
      root.classList.add('js-ready');
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02, rootMargin: '0px 0px -24px 0px' }
      );

      revealTargets.forEach((el) => revealObserver.observe(el));
    } else {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    }
  }

  /* ------------------------------------------------------------------------
     DOM Construction Helper
     ------------------------------------------------------------------------ */
  function appendTextElement(parent, tagName, className, text) {
    const element = document.createElement(tagName);
    element.className = className;
    element.textContent = text;
    parent.append(element);
    return element;
  }

  /* ------------------------------------------------------------------------
     Smooth Filter Helper (handles rapid clicks cleanly)
     ------------------------------------------------------------------------ */
  const filterTimers = new Map();
  const FILTER_EXIT_MS = 220;

  function applyCardFilter(cards, predicate) {
    const skipDelay = prefersReducedMotion();

    cards.forEach((card) => {
      const matches = predicate(card);
      const pending = filterTimers.get(card);
      if (pending) {
        clearTimeout(pending);
        filterTimers.delete(card);
      }

      if (matches) {
        card.classList.remove('hide');
        if (skipDelay) {
          card.classList.remove('filtering-out');
        } else {
          window.requestAnimationFrame(() => {
            card.classList.remove('filtering-out');
          });
        }
      } else if (skipDelay) {
        card.classList.add('filtering-out', 'hide');
      } else if (!card.classList.contains('hide')) {
        card.classList.add('filtering-out');
        const timer = setTimeout(() => {
          card.classList.add('hide');
          filterTimers.delete(card);
        }, FILTER_EXIT_MS);
        filterTimers.set(card, timer);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Frameworks & Ecosystem (verified from resume & portfolio scope)
     ------------------------------------------------------------------------ */
  const CATEGORY_LABELS = {
    web: 'Web & Mobile',
    ai: 'AI & ML',
    security: 'Security & Infra'
  };

  const FRAMEWORKS = [
    { name: 'React.js', short: 'Re', category: 'web', role: 'Component-driven UI development for responsive web applications.' },
    { name: 'Next.js', short: 'Nx', category: 'web', role: 'Modern full-stack React framework explored through ReactNext training.' },
    { name: 'Django', short: 'Dj', category: 'web', role: 'Python web framework for structured backends and rapid web delivery.' },
    { name: 'Spring Boot', short: 'SB', category: 'web', role: 'Java backend services and RESTful workflows in Complaint AI.' },
    { name: 'FastAPI', short: 'FA', category: 'web', role: 'High-speed Python inference API serving ML predictions to clients.' },
    { name: 'Flutter', short: 'Fl', category: 'web', role: 'Cross-platform mobile apps with Dart and Firebase integration.' },
    { name: 'REST APIs', short: 'API', category: 'web', role: 'Structured API design connecting front-end, mobile, and data layers.' },
    { name: 'Firebase', short: 'Fb', category: 'web', role: 'Authentication and app integration for Smart Crop Disease Detection.' },
    { name: 'PyTorch', short: 'PT', category: 'ai', role: 'Deep learning experimentation and neural network modeling in Python.' },
    { name: 'TensorFlow', short: 'TF', category: 'ai', role: 'Training and deploying computer vision models on real datasets.' },
    { name: 'Keras (MobileNet)', short: 'Ke', category: 'ai', role: 'Lightweight CNN architecture used for plant leaf disease classification.' },
    { name: 'Looker ML', short: 'Lk', category: 'ai', role: 'Semantic data modeling and analytics workflows built with Google Looker.' },
    { name: 'Gemini API', short: 'Gm', category: 'ai', role: 'Automated complaint categorization, scoring, and prioritization.' },
    { name: 'Generative AI', short: 'AI', category: 'ai', role: 'Conversational assistants and GenAI-powered data interpretation.' },
    { name: 'Kali Linux', short: 'KL', category: 'security', role: 'Linux security operations and defensive cybersecurity toolsets.' },
    { name: 'Cisco Packet Tracer', short: 'CP', category: 'security', role: 'Network topology simulation and computer networking fundamentals.' },
    { name: 'MySQL', short: 'SQ', category: 'security', role: 'Normalized schema design, integrity, and query optimization.' },
    { name: 'Git / GitHub', short: 'Git', category: 'security', role: 'Version control, collaboration, and GitHub Pages deployment.' },
    { name: 'Vercel', short: 'Vc', category: 'security', role: 'Fast static and web deployment hosting privacy-first tools like convertIQ.' }
  ];

  function drawFrameworkMarquee() {
    const track = $('#framework-marquee');
    if (!track) return;

    // Duplicate items once so the CSS -50% translate loops seamlessly.
    for (let copy = 0; copy < 2; copy += 1) {
      FRAMEWORKS.forEach((fw) => {
        const item = document.createElement('span');
        item.className = 'marquee-item';
        if (copy === 1) item.setAttribute('aria-hidden', 'true');

        const dot = document.createElement('span');
        dot.className = 'marquee-dot';
        dot.setAttribute('aria-hidden', 'true');

        const label = document.createTextNode(fw.name);
        item.append(dot, label);
        track.append(item);
      });
    }
  }

  function drawFrameworksGrid() {
    const grid = $('#frameworks-grid');
    if (!grid) return;

    FRAMEWORKS.forEach((fw) => {
      const card = document.createElement('article');
      card.className = 'glass fw-card';
      card.dataset.fwCat = fw.category;

      const badge = appendTextElement(card, 'div', 'fw-badge', fw.short);
      badge.setAttribute('aria-hidden', 'true');

      const body = document.createElement('div');
      appendTextElement(body, 'h3', 'font-semibold text-base', fw.name);
      appendTextElement(body, 'div', 'fw-meta mt-1', CATEGORY_LABELS[fw.category] || fw.category);
      appendTextElement(body, 'p', 'text-sm mu mt-2', fw.role);

      card.append(body);
      grid.append(card);
    });
  }

  drawFrameworkMarquee();
  drawFrameworksGrid();

  const fwFilterButtons = $$('.fw-filter');
  const fwCards = $$('.fw-card');

  fwFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.fw || 'all';
      fwFilterButtons.forEach((btn) => {
        const isSelected = btn === button;
        btn.classList.toggle('on', isSelected);
        btn.setAttribute('aria-pressed', String(isSelected));
      });

      applyCardFilter(fwCards, (card) => selected === 'all' || card.dataset.fwCat === selected);
    });
  });

  /* ------------------------------------------------------------------------
     Projects Filter
     ------------------------------------------------------------------------ */
  const projFilterButtons = $$('.filter');
  const projCards = $$('.proj');

  projFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.f || 'all';
      projFilterButtons.forEach((btn) => {
        const isSelected = btn === button;
        btn.classList.toggle('on', isSelected);
        btn.setAttribute('aria-pressed', String(isSelected));
      });

      applyCardFilter(projCards, (card) => {
        if (selected === 'all') return true;
        const categories = (card.dataset.c || '').split(' ');
        return categories.includes(selected);
      });
    });
  });

  /* ------------------------------------------------------------------------
     Certifications & Lightbox Preview
     ------------------------------------------------------------------------ */
  const CERTIFICATES = [
    {
      title: 'Cyber Analytics Job Simulation',
      issuer: 'Deloitte Australia',
      skills: 'Application Security, Computer Networking, Digital Forensics'
    },
    {
      title: 'Manage Data Models in Looker',
      issuer: 'Google',
      skills: 'Data Modeling, Looker ML'
    },
    {
      title: 'Building Smart Business Assistants with IBM',
      issuer: 'IBM / Coursera',
      skills: 'Conversational AI, Intent & Dialog Workflows'
    },
    {
      title: 'Job Simulation',
      issuer: 'KPMG UK',
      skills: 'Analytical Problem Solving, Reporting'
    },
    {
      title: 'Cybersecurity Job Simulation',
      issuer: 'Mastercard',
      skills: 'Threat Detection, Anti-Phishing'
    },
    {
      title: 'GenAI Powered Data Analytics Job Simulation',
      issuer: 'Tata Group',
      skills: 'Data Interpretation, Report Writing, GenAI Analytics'
    },
    {
      title: 'Kali Linux',
      issuer: 'WsCube Tech',
      skills: 'Ethical Hacking Tools, Linux Security Operations'
    },
    {
      title: 'Certified Software Engineer',
      issuer: 'HackerRank',
      skills: 'REST APIs, Software Problem Solving'
    },
    {
      title: 'Certified Problem Solver',
      issuer: 'HackerRank',
      skills: 'Data Structures, Algorithmic Problem Solving'
    },
    {
      title: 'A.I. & M.L. Vocational Training',
      issuer: 'AImaxa Tech',
      skills: 'Machine Learning, Web Development',
      image: 'assets/certificates/aimaxa-ai-ml.jpg'
    }
  ];

  const SAFE_CERT_PATH = /^assets\/certificates\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/;
  const lightbox = $('#lb');
  const lightboxImage = $('#lbimg');
  const lightboxTitle = $('#lbtitle');
  const closeLightboxButton = $('#lbclose');
  let previousFocus = null;

  if (lightbox) {
    lightbox.inert = true;
  }

  function openCertificate(certificate, trigger) {
    if (!lightbox || !lightboxImage || !lightboxTitle) return;
    if (!certificate.image || !SAFE_CERT_PATH.test(certificate.image)) return;

    previousFocus = trigger;
    lightboxImage.setAttribute('src', certificate.image);
    lightboxImage.setAttribute('alt', certificate.title + ' certificate');
    lightboxTitle.textContent = certificate.title;
    lightbox.inert = false;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (closeLightboxButton) closeLightboxButton.focus();
  }

  function closeCertificate() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightbox.inert = true;
    document.body.classList.remove('modal-open');
    if (lightboxImage) {
      lightboxImage.removeAttribute('src');
      lightboxImage.setAttribute('alt', '');
    }
    if (previousFocus) {
      previousFocus.focus();
      previousFocus = null;
    }
  }

  function drawCertificates() {
    const container = $('#certs');
    if (!container) return;

    CERTIFICATES.forEach((certificate) => {
      const card = document.createElement('article');
      card.className = 'glass p-5 flex flex-col certificate-card';
      appendTextElement(card, 'h3', 'font-semibold', certificate.title);
      appendTextElement(card, 'p', 'text-sm mt-2 accent-text', certificate.issuer);
      appendTextElement(card, 'p', 'text-xs mu mt-3', 'Skills built');
      appendTextElement(card, 'p', 'text-sm mu mt-1 flex-1', certificate.skills);

      if (certificate.image && SAFE_CERT_PATH.test(certificate.image)) {
        const preview = document.createElement('button');
        preview.className = 'btn certificate-preview mt-4';
        preview.type = 'button';
        preview.textContent = 'View certificate image';
        preview.setAttribute('aria-label', 'Preview ' + certificate.title + ' certificate');
        preview.addEventListener('click', () => openCertificate(certificate, preview));
        card.append(preview);
      }

      container.append(card);
    });
  }

  drawCertificates();

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeCertificate();
    });
  }
  if (closeLightboxButton) {
    closeLightboxButton.addEventListener('click', closeCertificate);
  }

  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (lightbox && lightbox.classList.contains('open')) {
      closeCertificate();
    } else if (menu && menu.classList.contains('is-open')) {
      setMenuOpen(false);
    }
  });

  /* ------------------------------------------------------------------------
     Contact Form (sanitized inputs, encoded mailto/Gmail links)
     ------------------------------------------------------------------------ */
  function cleanInput(value, maxLength) {
    return value
      .replace(/[\u0000-\u001f\u007f-\u009f]+/g, ' ')
      .trim()
      .slice(0, maxLength);
  }

  const contactForm = $('#cf');
  const copyMessageButton = $('#copymsg');
  let latestMessageBody = '';

  if (copyMessageButton) {
    copyMessageButton.addEventListener('click', async () => {
      if (!latestMessageBody) return;
      try {
        await navigator.clipboard.writeText(latestMessageBody);
        show('Message copied.');
      } catch {
        show('Copy failed. Email ' + EMAIL);
      }
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const nameInput = $('#n');
      const emailInput = $('#e');
      const messageInput = $('#m');
      if (!nameInput || !emailInput || !messageInput) return;

      const name = cleanInput(nameInput.value, 100);
      const email = cleanInput(emailInput.value, 254);
      const message = cleanInput(messageInput.value, 2000);
      nameInput.value = name;
      emailInput.value = email;
      messageInput.value = message;

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
        show('Add your name, a valid email and a message.');
        return;
      }

      const subject = 'Portfolio message from ' + name;
      latestMessageBody = message + '\n\nFrom: ' + name + ' (' + email + ')';
      const recipient = encodeURIComponent(EMAIL);
      const mailtoLink = $('#mailto');
      const gmailLink = $('#gmail');
      const sendOptions = $('#sendopts');

      if (mailtoLink) {
        mailtoLink.setAttribute(
          'href',
          'mailto:' +
            recipient +
            '?subject=' +
            encodeURIComponent(subject) +
            '&body=' +
            encodeURIComponent(latestMessageBody)
        );
      }
      if (gmailLink) {
        gmailLink.setAttribute(
          'href',
          'https://mail.google.com/mail/?view=cm&fs=1&to=' +
            recipient +
            '&su=' +
            encodeURIComponent(subject) +
            '&body=' +
            encodeURIComponent(latestMessageBody)
        );
      }
      if (sendOptions) sendOptions.classList.remove('hidden');
      show('Your message is ready. Choose how to send it below.');
    });
  }
})();
