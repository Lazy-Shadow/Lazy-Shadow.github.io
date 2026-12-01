const THREE = globalThis.THREE;

// ── EmailJS ──

const EMAILJS_CONFIG = {
  publicKey: 'mm472TKTy_BP9bIXH',
  serviceId: 'service_bbfhkx7',
  templateId: 'template_4mma65c'
};

const hasEmailJsConfig = () =>
  Boolean(
    window.emailjs &&
      EMAILJS_CONFIG.publicKey &&
      EMAILJS_CONFIG.serviceId &&
      EMAILJS_CONFIG.templateId &&
      !Object.values(EMAILJS_CONFIG).some((value) => value.startsWith('YOUR_'))
  );

// EmailJS v4 replaces its internal storage provider with whatever init() passes,
// so the throttle only works when a provider is supplied here.
const emailjsStorage = {
  get: (key) => {
    try {
      return Promise.resolve(window.localStorage.getItem(key));
    } catch {
      return Promise.resolve(null);
    }
  },
  set: (key, value) => {
    try {
      return Promise.resolve(window.localStorage.setItem(key, value));
    } catch {
      return Promise.resolve();
    }
  }
};

// ── Preferences ──

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

const palettes = [
  {
    name: 'Lime',
    dark: {
      accent: '#c9ff52', hover: '#dcff91', soft: 'rgba(201, 255, 82, 0.12)',
      on: '#0b0b0d', violet: '#8d7bff', three: { accent: 0xc9ff52, violet: 0x8d7bff }
    },
    light: {
      accent: '#4f7022', hover: '#3f5c19', soft: 'rgba(79, 112, 34, 0.13)',
      on: '#ffffff', violet: '#6a5aa8', three: { accent: 0x4f7022, violet: 0x6a5aa8 }
    }
  },
  {
    name: 'Sky',
    dark: {
      accent: '#5ad8ff', hover: '#a3eaff', soft: 'rgba(90, 216, 255, 0.12)',
      on: '#061319', violet: '#6f8dff', three: { accent: 0x5ad8ff, violet: 0x6f8dff }
    },
    light: {
      accent: '#226a90', hover: '#1a5575', soft: 'rgba(34, 106, 144, 0.13)',
      on: '#ffffff', violet: '#525fa0', three: { accent: 0x226a90, violet: 0x525fa0 }
    }
  },
  {
    name: 'Coral',
    dark: {
      accent: '#ff8a6b', hover: '#ffb19b', soft: 'rgba(255, 138, 107, 0.12)',
      on: '#1a0a06', violet: '#ff6ba8', three: { accent: 0xff8a6b, violet: 0xff6ba8 }
    },
    light: {
      accent: '#9e442c', hover: '#84351f', soft: 'rgba(158, 68, 44, 0.13)',
      on: '#ffffff', violet: '#8f4d79', three: { accent: 0x9e442c, violet: 0x8f4d79 }
    }
  },
  {
    name: 'Purple',
    dark: {
      accent: '#b98cff', hover: '#d2b3ff', soft: 'rgba(185, 140, 255, 0.14)',
      on: '#160c24', violet: '#e879f9', three: { accent: 0xb98cff, violet: 0xe879f9 }
    },
    light: {
      accent: '#6b3fa0', hover: '#57327f', soft: 'rgba(107, 63, 160, 0.13)',
      on: '#ffffff', violet: '#8b3f8f', three: { accent: 0x6b3fa0, violet: 0x8b3f8f }
    }
  }
];

let paletteIndex = 0;
let theme = document.documentElement.dataset?.theme === 'light' ? 'light' : 'dark';
let applyScenePalette = null;
let applyFilter = () => {};
let toastTimer;

try {
  const saved = Number(localStorage.getItem('portfolio-palette'));
  if (Number.isInteger(saved) && saved >= 0 && saved < palettes.length) paletteIndex = saved;
} catch {
  paletteIndex = 0;
}

const caseStudies = {
  company: {
    kicker: 'Company · 2025',
    title: 'BlankCO PH Solutions',
    summary: "A student-led digital solutions team I co-founded and lead as Chief Technology Officer, building full-stack web and mobile products from Barsat East, Baggao while studying BS IT at Saint Joseph's College of Baggao (2024–2028).",
    challenge: 'Ideas often arrive as a rough brief and a deadline. The challenge is turning that into a product with a clear interface, a dependable backend and code the team can keep shipping.',
    approach: 'I lead the technical direction at BlankCO PH Solutions: setting architecture, shaping UI/UX, and building web features in JavaScript, TypeScript, PLpgSQL, HTML and CSS. My rule — “If the code works, don\'t touch it” — keeps us focused on changes that actually matter.',
    outcome: 'A small student-led team shipping considered web and mobile solutions, with design and engineering decisions made in the same room.',
    metrics: ['Co-founder & CTO', 'Student-led team', 'Web + mobile'],
    stack: ['JavaScript', 'TypeScript', 'PLpgSQL', 'HTML', 'CSS'],
    role: 'Co-founder & Chief Technology Officer',
    year: '2025',
    image: 'assets/images/company/blc.png',
    imageAlt: 'BlankCO PH Solutions website screenshot',
    imageCaption: 'Proof · BlankCO PH Solutions',
    url: 'https://www.blankcoph.solutions/'
  },
  attendance: {
    kicker: 'Mobile app · 2026',
    title: 'Attendance Checker',
    summary: 'A mobile tool for taking attendance in the field without turning the log into paperwork.',
    challenge: 'Attendance is usually the small task that slows everything else down. It needs to be fast enough to use at the door and clear enough to trust later.',
    approach: 'I designed a short check-in flow in Flutter and a readable attendance log, keeping the core actions close to the top of the screen so it works one-handed on a phone.',
    outcome: 'A straightforward app where marking someone present takes seconds and the record stays easy to search and review.',
    metrics: ['Quick check-in', 'Readable log', 'Mobile-first'],
    stack: ['Flutter', 'Mobile app', 'Attendance'],
    role: 'Mobile developer & UI/UX',
    year: '2026',
    images: [
      'assets/images/attendance/at.jpg',
      'assets/images/attendance/at2.jpg',
      'assets/images/attendance/at3.jpg',
      'assets/images/attendance/at4.jpg'
    ],
    imageAlt: 'Attendance Checker app screenshot',
    imageCaption: 'Proof · Attendance Checker'
  },
  srrt: {
    kicker: 'Laravel system · 2026',
    title: 'Farmers SRRT',
    summary: 'Service Request & Rating System for managing farmer requests from submission through office routing, referrals and ratings.',
    challenge: 'Farmer requests were hard to trace once they moved between offices. Status, ownership and feedback lived in different places, so nobody could see where a request stood.',
    approach: 'I built a Laravel system with Eloquent models for requests, offices, referrals and ratings. Requests carry location, priority and an optional calamity flag, then flow through offices with a full status history. Staff can refer requests in or out, and farmers rate completed work. File attachments and a role field on the User model keep the workflow accountable.',
    outcome: 'One place to submit, route, refer, resolve and rate a request — with history that makes every hand-off visible.',
    metrics: ['Office routing', 'Referrals + ratings', 'Status history'],
    stack: ['PHP', 'Laravel', 'MySQL / SQLite', 'Eloquent ORM', 'Blade'],
    role: 'Full-stack developer',
    year: '2026',
    image: 'assets/images/srrt/pgc.png',
    imageAlt: 'Farmers SRRT dashboard screenshot',
    imageCaption: 'Proof · Farmers SRRT'
  },
  survey: {
    kicker: 'Web platform · 2025',
    title: 'Survey Profiling Tool',
    summary: 'A family profiling survey application for the Archdiocese of Tuguegarao, built to collect and manage household data across parishes.',
    challenge: 'Household profiling was spread across forms and spreadsheets, with no clean way to keep parish data separate or guide families through a long survey.',
    approach: 'I built a multi-step intake flow in Express and EJS covering household info, family members, health conditions and socio-economic data. Three roles — parish, archdiocese and admin — control scope, with parish users isolated to their own records. The participant dashboard supports search, view, edit and delete, backed by MySQL locally and Supabase PostgreSQL in production. A Vercel entry point keeps deployment serverless-ready.',
    outcome: 'A responsive tool that turns a long profiling process into a guided workflow, with the right data visible to the right role.',
    metrics: ['3 user roles', 'Multi-step intake', 'Parish-level isolation'],
    stack: ['Node.js', 'Express', 'EJS', 'MySQL / MariaDB', 'Supabase', 'Bootstrap', 'Biome', 'Vercel'],
    role: 'Full-stack developer',
    year: '2025',
    image: 'assets/images/survey/fampl.png',
    imageAlt: 'Survey Profiling Tool dashboard screenshot',
    imageCaption: 'Proof · Family profiling dashboard',
    url: 'https://survey-profiling-tool.vercel.app/'
  },
  jarvis: {
    kicker: 'AI assistant · 2026',
    title: 'Jarvis',
    summary: 'A Jarvis-style AI assistant made with Python. It listens, talks back and does what I tell it to do on the computer.',
    challenge: 'I didn’t want another chatbot that only answers questions. I wanted something that actually acts — like a helper sitting on the machine.',
    approach: 'I built it in Python with voice input and speech output, then wired commands for real computer actions: opening the browser, deleting a file, writing code and speaking back like Jarvis.',
    outcome: 'An assistant that feels like a real helper — it talks to me and gets the job done instead of just replying in a chat window.',
    metrics: ['Python', 'Voice', 'Computer actions'],
    stack: ['Python', 'AI assistant', 'Voice commands', 'System automation'],
    role: 'Solo builder',
    year: '2026',
    image: 'assets/images/jarvis/jarvis.png',
    imageAlt: 'Jarvis AI assistant screenshot',
    imageCaption: 'Proof · Jarvis'
  },
  univere: {
    kicker: 'School project · Grade 12',
    title: 'Universe',
    summary: 'A Grade 12 project about the solar system, built with HTML, CSS and JavaScript. It shows ultra-realistic planets with every planet listed and their details.',
    challenge: 'The solar system is a lot of information. I wanted a way to show the planets clearly, make them look impressive and still keep the details easy to read.',
    approach: 'I used HTML to list the planets, CSS for the ultra-realistic look and layout, and JavaScript to let you select a planet and view its details.',
    outcome: 'A simple but striking solar system project where every planet is listed and can be explored.',
    metrics: ['Grade 12', 'Solar system', 'Planet details'],
    stack: ['HTML', 'CSS', 'JavaScript'],
    role: 'Student project',
    year: 'Grade 12',
    images: [
      'assets/images/universe/u1.png',
      'assets/images/universe/u2.png',
      'assets/images/universe/u3.png'
    ],
    imageAlt: 'Universe solar system project screenshot',
    imageCaption: 'Proof · Universe'
  },
  hms: {
    kicker: 'Hotel system · 2026',
    title: 'Cozy Hub',
    summary: 'Cozy Hub is a browser-based hotel hub for rooms, guests and bookings, built with plain HTML, CSS and JavaScript.',
    challenge: 'Hotel details get messy fast. I wanted one calm, clear screen for rooms, guests and bookings instead of scattered notes.',
    approach: 'I built the layout in HTML, styled it with warm, cozy CSS and used JavaScript to handle the booking flow and states in the browser.',
    outcome: 'A small, comfortable hub for managing the basics of a hotel — soft on the eyes and easy to use.',
    metrics: ['Rooms', 'Guests', 'Bookings'],
    stack: ['HTML', 'CSS', 'JavaScript'],
    role: 'Solo builder',
    year: '2026',
    images: [
      'assets/images/hotelmanagementsystem/h1.png',
      'assets/images/hotelmanagementsystem/h2.png',
      'assets/images/hotelmanagementsystem/h3.png',
      'assets/images/hotelmanagementsystem/h4.png'
    ],
    imageAlt: 'Cozy Hub screenshot',
    imageCaption: 'Proof · Cozy Hub'
  },
  clawmachine: {
    kicker: 'Personal project · 2026',
    title: 'Claw Machine',
    summary: 'A cute and cozy claw machine game built with HTML, CSS and JavaScript — soft, simple and easy to relax with.',
    challenge: 'I wanted it to feel warm and comforting, not like a stiff arcade machine. The movement had to be simple enough to enjoy and satisfying enough to keep trying.',
    approach: 'I used HTML for the machine layout, CSS for the soft colours and animations, and JavaScript for the controls, game states and that small win moment when the claw catches a prize.',
    outcome: 'A little browser game that feels cute, calm and nice to play — made with plain HTML, CSS and JS.',
    metrics: ['Cute & cozy', 'Browser game', 'HTML + CSS + JS'],
    stack: ['HTML', 'CSS', 'JavaScript'],
    role: 'Solo builder',
    year: '2026',
    images: [
      'assets/images/clawmachine/c1.png',
      'assets/images/clawmachine/c2.png'
    ],
    imageAlt: 'Claw Machine game screenshot',
    imageCaption: 'Proof · Claw Machine'
  },
  location: {
    kicker: 'Location app · 2025',
    title: 'LocMate',
    summary: 'A mobile app for sharing live location with chosen contacts, without making the experience feel heavy or invasive.',
    challenge: 'Location sharing only works when people trust it. The hard part is keeping the map useful while making consent and control obvious.',
    approach: 'I built the app in Flutter with a short setup flow, clear sharing states and a map view that updates without draining the phone. Permissions stay explicit so sharing starts only when the user chooses it.',
    outcome: 'A simple way to let people know where you are, with control that stays in their hands.',
    metrics: ['Live location', 'Clear permissions', 'Mobile-first'],
    stack: ['Flutter', 'Maps', 'Realtime updates'],
    role: 'Mobile developer',
    year: '2025',
    image: 'assets/images/location/locm.jpg',
    imageAlt: 'LocMate app screenshot',
    imageCaption: 'Proof · LocMate'
  }
};

// ── Feedback ──

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

// ── Accent palette ──

function applyPalette(index) {
  paletteIndex = (index + palettes.length) % palettes.length;
  const palette = palettes[paletteIndex][theme];
  const root = document.documentElement;

  root.style.setProperty('--accent', palette.accent);
  root.style.setProperty('--accent-hover', palette.hover);
  root.style.setProperty('--accent-soft', palette.soft);
  root.style.setProperty('--accent-on', palette.on);
  root.style.setProperty('--violet', palette.violet);

  const toggle = document.getElementById('theme-toggle');
  if (toggle) toggle.setAttribute('aria-label', `Change accent colour, current: ${palettes[paletteIndex].name}`);

  try {
    localStorage.setItem('portfolio-palette', String(paletteIndex));
  } catch {
    // Storage may be unavailable in private browsing.
  }

  applyScenePalette?.(palette);
}

function applyTheme(next) {
  theme = next === 'light' ? 'light' : 'dark';
  const root = document.documentElement;
  if (root.dataset) root.dataset.theme = theme;

  const button = document.getElementById('mode-toggle');
  if (button) {
    const label = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    button.innerHTML = `<span aria-hidden="true">${theme === 'light' ? '☾' : '☀'}</span>`;
  }

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#e9e7df' : '#08080b');

  try {
    localStorage.setItem('portfolio-theme', theme);
  } catch {
    // Storage may be unavailable in private browsing.
  }

  applyPalette(paletteIndex);
}

function initTheme() {
  const button = document.getElementById('mode-toggle');
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');

  if (root.dataset && root.dataset.theme) theme = root.dataset.theme === 'light' ? 'light' : 'dark';
  if (root.dataset) root.dataset.theme = theme;
  if (meta) meta.setAttribute('content', theme === 'light' ? '#e9e7df' : '#08080b');
  if (button) {
    const label = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
    button.innerHTML = `<span aria-hidden="true">${theme === 'light' ? '☾' : '☀'}</span>`;
    button.addEventListener('click', () => {
      applyTheme(theme === 'light' ? 'dark' : 'light');
      showToast(`${theme === 'light' ? 'Light' : 'Dark'} mode`);
    });
  }

  const system = window.matchMedia?.('(prefers-color-scheme: light)');
  let stored = null;
  try {
    stored = localStorage.getItem('portfolio-theme');
  } catch {
    stored = null;
  }
  if (system?.addEventListener && stored !== 'light' && stored !== 'dark') {
    system.addEventListener('change', (event) => {
      try {
        if (localStorage.getItem('portfolio-theme')) return;
      } catch {
        // Follow the system when storage is unavailable.
      }
      theme = event.matches ? 'light' : 'dark';
      applyPalette(paletteIndex);
    });
  }
}

function initPalette() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  applyPalette(paletteIndex);
  toggle.addEventListener('click', () => {
    applyPalette(paletteIndex + 1);
    showToast(`${palettes[paletteIndex].name} accent`);
  });
}

// ── Interface ──

function initHeader() {
  const header = document.getElementById('site-header');
  const nav = document.getElementById('primary-nav');
  const toggle = document.getElementById('nav-toggle');
  const progress = document.getElementById('scroll-progress');
  if (!header || !nav || !toggle) return;

  const closeNav = () => {
    nav.classList.remove('is-open');
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  };

  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });

  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeNav();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeNav();
  });

  document.addEventListener('click', (event) => {
    if (!header.contains(event.target)) closeNav();
  });

  const links = [...nav.querySelectorAll('a')];
  const sections = links.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  let ticking = false;

  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    }

    const marker = window.scrollY + window.innerHeight * 0.4;
    let active = '';

    sections.forEach((section) => {
      if (section.offsetTop <= marker) active = `#${section.id}`;
    });

    links.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === active));
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }, { passive: true });

  update();
}

function initReveal() {
  const items = [...document.querySelectorAll('.reveal')];
  document.documentElement.classList.add('reveal-ready');
  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  items.forEach((item) => observer.observe(item));
}

function initTilt() {
  if (!finePointer.matches || reduceMotion.matches) return;

  document.querySelectorAll('[data-tilt]').forEach((element) => {
    const state = { rx: 0, ry: 0, targetRx: 0, targetRy: 0, frame: null };

    const tick = () => {
      state.rx += (state.targetRx - state.rx) * 0.12;
      state.ry += (state.targetRy - state.ry) * 0.12;
      element.style.setProperty('--rx', `${state.rx.toFixed(2)}deg`);
      element.style.setProperty('--ry', `${state.ry.toFixed(2)}deg`);

      const settled = Math.abs(state.targetRx - state.rx) < 0.01
        && Math.abs(state.targetRy - state.ry) < 0.01;

      if (settled) {
        state.rx = state.targetRx;
        state.ry = state.targetRy;
        element.style.setProperty('--rx', `${state.rx.toFixed(2)}deg`);
        element.style.setProperty('--ry', `${state.ry.toFixed(2)}deg`);
        state.frame = null;
        return;
      }

      state.frame = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (state.frame === null) state.frame = requestAnimationFrame(tick);
    };

    element.addEventListener('pointermove', (event) => {
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      state.targetRy = x * 7;
      state.targetRx = -y * 7;
      schedule();
    });

    element.addEventListener('pointerleave', () => {
      state.targetRx = 0;
      state.targetRy = 0;
      schedule();
    });
  });
}

function initFilters() {
  const chips = [...document.querySelectorAll('.filter-chip')];
  const projects = [...document.querySelectorAll('.project[data-category]')];
  const count = document.getElementById('filter-count');
  if (!chips.length || !projects.length) return;

  applyFilter = (filter, options = {}) => {
    const active = chips.some((chip) => chip.dataset.filter === filter) ? filter : 'all';
    let shown = 0;

    projects.forEach((project) => {
      const match = active === 'all' || project.dataset.category === active;
      project.hidden = !match;

      if (match) {
        shown += 1;
        if (!reduceMotion.matches && project.animate) {
          project.animate(
            [
              { opacity: 0, transform: 'translateY(12px)' },
              { opacity: 1, transform: 'translateY(0)' }
            ],
            { duration: 450, delay: shown * 45, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
        }
      }
    });

    chips.forEach((chip) => {
      const isActive = chip.dataset.filter === active;
      chip.classList.toggle('is-active', isActive);
      chip.setAttribute('aria-pressed', String(isActive));
    });

    if (count) count.textContent = `${shown} ${shown === 1 ? 'project' : 'projects'}`;
    window.dispatchEvent(new CustomEvent('portfolio:filter', { detail: { filter: active } }));

    if (options.label) showToast(`Showing ${options.label} work`);
    if (options.scroll) {
      document.getElementById('work')?.scrollIntoView({
        behavior: reduceMotion.matches ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  };

  chips.forEach((chip) => chip.addEventListener('click', () => applyFilter(chip.dataset.filter)));
  applyFilter('all');
}

function initCaseStudies() {
  const dialog = document.getElementById('case-modal');
  const content = document.getElementById('case-content');
  const close = document.getElementById('case-close');
  if (!dialog || !content || !close) return;

  const open = (key) => {
    const entry = caseStudies[key];
    if (!entry) return;

    const proofImages = entry.images || (entry.image ? [entry.image] : []);
    const proof = proofImages.length ? `
      <div class="case-modal__proofs">
        ${proofImages.map((src, index) => `
          <figure class="case-modal__proof">
            <img src="${src}" alt="${entry.imageAlt || `${entry.title} screenshot`}${proofImages.length > 1 ? ` ${index + 1}` : ''}" loading="lazy" title="Click for full screen">
            <figcaption>${entry.imageCaption || 'Project screenshot'}${proofImages.length > 1 ? ` ${index + 1}` : ''} <span>Click for full screen</span></figcaption>
          </figure>
        `).join('')}
      </div>
    ` : '';

    content.innerHTML = `
      <p class="case-modal__kicker">${entry.kicker}</p>
      <h2 id="case-title">${entry.title}</h2>
      <p class="case-modal__summary">${entry.summary}</p>
      ${proof}
      <div class="case-modal__grid">
        <div><h3>The challenge</h3><p>${entry.challenge}</p></div>
        <div><h3>What I did</h3><p>${entry.approach}</p></div>
      </div>
      <div class="case-modal__grid">
        <div><h3>Outcome</h3><p>${entry.outcome}</p></div>
        <div>
          <h3>Impact</h3>
          <div class="case-modal__metrics">${entry.metrics.map((metric) => `<span>${metric}</span>`).join('')}</div>
        </div>
      </div>
      <ul class="tags case-modal__stack">${entry.stack.map((item) => `<li>${item}</li>`).join('')}</ul>
      <div class="case-modal__foot"><span>Role · ${entry.role}</span><span>${entry.year}</span></div>
      ${entry.url ? `<a class="case-modal__link" href="${entry.url}" target="_blank" rel="noopener noreferrer">Visit live site <span aria-hidden="true">↗</span></a>` : ''}
    `;

    document.body.classList.add('modal-open');
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    close.focus();
  };

  const closeModal = () => {
    if (dialog.open && typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    document.body.classList.remove('modal-open');
  };

  content.addEventListener('click', (event) => {
    const image = event.target?.closest?.('.case-modal__proof img');
    if (!image) return;

    const request = image.requestFullscreen || image.webkitRequestFullscreen;
    if (request) request.call(image);
    else if (typeof window.open === 'function') window.open(image.src, '_blank', 'noopener,noreferrer');
  });

  close.addEventListener('click', closeModal);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeModal();
  });
  dialog.addEventListener('close', () => document.body.classList.remove('modal-open'));

  document.querySelectorAll('.project[data-project]').forEach((project) => {
    project.addEventListener('click', () => open(project.dataset.project));
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const dialog = document.getElementById('contact-modal');
  const close = document.getElementById('contact-modal-close');
  const okay = document.getElementById('contact-modal-okay');
  const submit = form?.querySelector('button[type="submit"]');
  if (!form || !dialog || !close || !okay) return;

  const fallback = document.getElementById('contact-fallback');
  const fallbackClose = document.getElementById('contact-fallback-close');
  const fallbackOpen = document.getElementById('contact-fallback-open');
  const fallbackCopy = document.getElementById('contact-fallback-copy');
  const fallbackNote = document.getElementById('contact-fallback-note');
  const trap = form.querySelector('[name="website"]');
  const copyLabel = fallbackCopy?.textContent;
  const email = 'eidanramos1217@gmail.com';
  const originalLabel = submit?.innerHTML;

  let fallbackText = '';

  if (hasEmailJsConfig()) {
    window.emailjs.init({
      publicKey: EMAILJS_CONFIG.publicKey,
      limitRate: { id: 'contact-form', throttle: 60000 },
      storageProvider: emailjsStorage
    });
  }

  const openDialog = (el, focusTarget) => {
    document.body.classList.add('modal-open');
    if (typeof el.showModal === 'function') el.showModal();
    else el.setAttribute('open', '');
    focusTarget?.focus();
  };

  const closeDialog = (el) => {
    if (el.open && typeof el.close === 'function') el.close();
    else el.removeAttribute('open');
    document.body.classList.remove('modal-open');
  };

  const openModal = () => {
    form.reset();
    openDialog(dialog, close);
  };

  const showFallback = (values, kind) => {
    const subject = `New inquiry — ${values.topic}`;
    const body = `${values.message}\n\n— ${values.name}\n${values.email}`;
    fallbackText = `${subject}\n\n${body}`;

    if (fallbackOpen) fallbackOpen.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (fallbackCopy) fallbackCopy.textContent = copyLabel;
    if (fallbackNote) {
      if (kind === 'rate') {
        fallbackNote.textContent = 'One message just went through from this browser. Send this one from your mail app, or copy it and email me directly.';
      } else if (kind === 'limit') {
        fallbackNote.textContent = 'The email service is out of sends for now. Your message is ready — open it in your mail app, or copy it and email me directly.';
      } else {
        fallbackNote.textContent = 'The form could not send your message. Your message is ready — open it in your mail app, or copy it and email me directly.';
      }
    }

    if (fallback) openDialog(fallback, fallbackOpen ?? fallbackClose);
    else showToast("Couldn't send right now — email me directly.");
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (trap && trap.value.trim()) return;

    if (!hasEmailJsConfig()) {
      showToast('Email form is not set up yet — please email me directly.');
      return;
    }

    const values = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      topic: form.elements.topic.value.trim(),
      message: form.elements.message.value.trim()
    };

    if (submit) {
      submit.disabled = true;
      submit.innerHTML = 'Sending <span aria-hidden="true">…</span>';
    }

    try {
      const response = await window.emailjs.sendForm(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        form
      );
      if (response.status !== 200) throw response;
      openModal();
    } catch (error) {
      const status = error?.status;
      const text = String(error?.text || error?.message || '');
      const kind = status === 429 || /throttle|too many/i.test(text)
        ? 'rate'
        : /limit|quota/i.test(text) ? 'limit' : 'error';
      showFallback(values, kind);
    } finally {
      if (submit) {
        submit.disabled = false;
        submit.innerHTML = originalLabel;
      }
    }
  });

  close.addEventListener('click', () => closeDialog(dialog));
  okay.addEventListener('click', () => closeDialog(dialog));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog(dialog);
  });
  dialog.addEventListener('close', () => document.body.classList.remove('modal-open'));

  if (fallback) {
    fallbackClose?.addEventListener('click', () => closeDialog(fallback));
    fallback.addEventListener('click', (event) => {
      if (event.target === fallback) closeDialog(fallback);
    });
    fallback.addEventListener('close', () => document.body.classList.remove('modal-open'));
  }

  fallbackCopy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(fallbackText);
      fallbackCopy.textContent = 'Copied';
      setTimeout(() => {
        fallbackCopy.textContent = copyLabel;
      }, 2000);
    } catch {
      showToast('Copy failed — please select the text and copy it.');
    }
  });
}

function initPhone() {
  const habits = [...document.querySelectorAll('.habit')];
  const count = document.getElementById('habit-count');
  const ring = document.querySelector('.phone__ring');
  if (!habits.length || !count || !ring) return;

  const update = () => {
    const done = habits.filter((habit) => habit.getAttribute('aria-pressed') === 'true').length;
    count.textContent = String(done);
    ring.style.setProperty('--progress', `${(done / habits.length) * 100}%`);
  };

  habits.forEach((habit) => {
    habit.addEventListener('click', () => {
      const wasDone = habit.getAttribute('aria-pressed') === 'true';
      habit.setAttribute('aria-pressed', String(!wasDone));

      const check = habit.querySelector('.phone__check');
      check?.classList.toggle('is-done', !wasDone);
      if (check) check.textContent = wasDone ? '' : '✓';

      update();
    });
  });

  update();
}

function initYear() {
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
}

// ── 3D hero scene ──

function initHeroScene() {
  const canvas = document.getElementById('hero-canvas');
  const hero = document.getElementById('home');
  const labelLayer = document.getElementById('node-labels');
  if (!canvas || !hero) return;

  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch {
    canvas.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const world = new THREE.Group();
  scene.add(world);

  const core = new THREE.Group();
  world.add(core);

  const coreGeometry = new THREE.IcosahedronGeometry(1.5, 1);
  const coreMaterial = new THREE.MeshStandardMaterial({
    color: 0x1b1830,
    metalness: 0.55,
    roughness: 0.3,
    flatShading: true,
    emissive: 0x17102b,
    emissiveIntensity: 0.55
  });
  const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
  core.add(coreMesh);

  const edgeLines = new THREE.LineSegments(
    new THREE.EdgesGeometry(coreGeometry),
    new THREE.LineBasicMaterial({ color: 0xc9ff52, transparent: true, opacity: 0.55 })
  );
  core.add(edgeLines);

  const inner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 2),
    new THREE.MeshBasicMaterial({ color: 0x8d7bff, wireframe: true, transparent: true, opacity: 0.28 })
  );
  core.add(inner);

  const domains = [
    { name: 'Web', filter: 'web' },
    { name: 'API', filter: 'platform' },
    { name: 'Mobile', filter: 'mobile' },
    { name: 'Data', filter: 'platform' },
    { name: 'Design', filter: 'design' }
  ];

  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const glowContext = glowCanvas.getContext('2d');
  const glowGradient = glowContext.createRadialGradient(64, 64, 0, 64, 64, 64);
  glowGradient.addColorStop(0, 'rgba(255,255,255,0.95)');
  glowGradient.addColorStop(0.25, 'rgba(255,255,255,0.32)');
  glowGradient.addColorStop(1, 'rgba(255,255,255,0)');
  glowContext.fillStyle = glowGradient;
  glowContext.fillRect(0, 0, 128, 128);

  const glowTexture = new THREE.CanvasTexture(glowCanvas);
  glowTexture.colorSpace = THREE.SRGBColorSpace;

  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xc9ff52,
    transparent: true,
    opacity: 0.75,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  coreGlow.scale.set(6.5, 6.5, 1);
  coreGlow.renderOrder = -1;
  world.add(coreGlow);

  const orbitSpecs = [
    { radiusX: 2.35, radiusZ: 1.9, tilt: [1.12, 0.18, 0.12], color: 0xc9ff52, opacity: 0.72, speed: 0.28, precess: 0.02 },
    { radiusX: 3.05, radiusZ: 2.45, tilt: [0.4, 1.05, 0.45], color: 0x8d7bff, opacity: 0.55, speed: 0.2, precess: -0.014 },
    { radiusX: 3.75, radiusZ: 3.05, tilt: [1.5, 0.55, -0.35], color: 0xffffff, opacity: 0.17, speed: 0.14, precess: 0.009 }
  ];

  const orbits = orbitSpecs.map((spec) => {
    const group = new THREE.Group();
    group.rotation.set(...spec.tilt);
    world.add(group);

    const points = [];

    for (let i = 0; i < 180; i += 1) {
      const angle = (i / 180) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * spec.radiusX, 0, Math.sin(angle) * spec.radiusZ));
    }

    const curve = new THREE.CatmullRomCurve3(points, true, 'centripetal');
    const ring = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 240, 0.009, 5, true),
      new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: spec.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    group.add(ring);

    return { ...spec, group, ring };
  });

  const nodeGeometry = new THREE.OctahedronGeometry(0.14);
  const satellites = domains.map((domain, index) => {
    const orbit = orbits[index % orbits.length];
    const color = index % 2 ? 0x8d7bff : 0xc9ff52;
    const mesh = new THREE.Mesh(nodeGeometry, new THREE.MeshBasicMaterial({ color }));
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture,
      color,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    glow.scale.set(0.85, 0.85, 1);
    mesh.add(glow);
    orbit.group.add(mesh);

    return {
      mesh,
      glow,
      orbit,
      angle: (index * Math.PI * 2) / domains.length + index * 0.35,
      speed: orbit.speed * (1 + index * 0.08)
    };
  });
  const nodes = satellites.map((satellite) => satellite.mesh);

  const labels = labelLayer
    ? domains.map((domain) => {
      const label = document.createElement('span');
      label.className = 'node-label';
      label.textContent = domain.name;
      labelLayer.append(label);
      return label;
    })
    : [];

  const particleCount = window.innerWidth < 760 ? 350 : 700;
  const positions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i += 1) {
    const radius = 4 + Math.random() * 3;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.cos(phi) * 0.7;
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }

  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({
      color: 0xbdb9dc,
      size: 0.035,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
      depthWrite: false
    })
  );
  world.add(particles);

  scene.add(new THREE.AmbientLight(0x8f9bff, 0.6));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(4, 6, 8);
  scene.add(keyLight);

  const violetLight = new THREE.PointLight(0x8d7bff, 18, 20);
  violetLight.position.set(-4, -2, 3);
  scene.add(violetLight);

  const limeLight = new THREE.PointLight(0xc9ff52, 10, 20);
  limeLight.position.set(4, 3, -2);
  scene.add(limeLight);

  applyScenePalette = (palette) => {
    edgeLines.material.color.setHex(palette.three.accent);
    inner.material.color.setHex(palette.three.violet);
    coreGlow.material.color.setHex(palette.three.accent);
    orbits[0].ring.material.color.setHex(palette.three.accent);
    orbits[1].ring.material.color.setHex(palette.three.violet);
    satellites.forEach((satellite, index) => {
      const color = index % 2 ? palette.three.violet : palette.three.accent;
      satellite.mesh.material.color.setHex(color);
      satellite.glow.material.color.setHex(color);
    });
    violetLight.color.setHex(palette.three.violet);
    limeLight.color.setHex(palette.three.accent);
  };
  applyScenePalette(palettes[paletteIndex][theme]);

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const drag = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, active: false, moved: false, lastX: 0, lastY: 0, startX: 0, startY: 0 };
  const ndc = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const projected = new THREE.Vector3();
  const clock = new THREE.Clock();
  let scrollShift = 0;
  let pulse = 0;
  let hoveredNode = -1;
  let frame = null;
  let visible = true;

  const clamp = THREE.MathUtils.clamp;

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    const compact = window.innerWidth < 760;
    world.position.set(compact ? 0 : 2.1, compact ? -0.6 : 0, 0);
    world.scale.setScalar(compact ? Math.min(0.58, width / 620) : 1);
    camera.position.z = compact ? 12 : 9;
  };

  const setPointer = (event) => {
    const rect = hero.getBoundingClientRect();
    pointer.tx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.ty = ((event.clientY - rect.top) / rect.height) * 2 - 1;

    const canvasRect = canvas.getBoundingClientRect();
    ndc.x = ((event.clientX - canvasRect.left) / canvasRect.width) * 2 - 1;
    ndc.y = -((event.clientY - canvasRect.top) / canvasRect.height) * 2 + 1;
  };

  const cast = (target) => {
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObject(target, false).length > 0;
  };

  const findNode = () => {
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(nodes, false);
    return hits.length ? nodes.indexOf(hits[0].object) : -1;
  };

  const setHoveredNode = (index) => {
    hoveredNode = index;
    labels.forEach((label, labelIndex) => label.classList.toggle('is-near', labelIndex === index));
  };

  hero.addEventListener('pointerdown', (event) => {
    if (event.target.closest?.('.hero__content')) return;

    setPointer(event);
    drag.active = true;
    drag.moved = false;
    drag.lastX = drag.startX = event.clientX;
    drag.lastY = drag.startY = event.clientY;
    drag.vx = 0;
    drag.vy = 0;
    hero.setPointerCapture?.(event.pointerId);
  });

  hero.addEventListener('pointermove', (event) => {
    setPointer(event);

    if (drag.active) {
      const dx = event.clientX - drag.lastX;
      const dy = event.clientY - drag.lastY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;

      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 5) drag.moved = true;

      if (drag.moved) {
        drag.tx = clamp(drag.tx + dx * 0.008, -1.8, 1.8);
        drag.ty = clamp(drag.ty + dy * 0.006, -0.8, 0.8);
        drag.vx = dx * 0.008;
        drag.vy = dy * 0.006;
      }
    }

    const nodeIndex = findNode();
    setHoveredNode(nodeIndex);
    hero.style.cursor = drag.active
      ? (drag.moved ? 'grabbing' : 'pointer')
      : (nodeIndex >= 0 || cast(coreMesh) ? 'pointer' : 'grab');
  }, { passive: true });

  hero.addEventListener('pointerup', (event) => {
    if (!drag.active) return;
    drag.active = false;
    hero.releasePointerCapture?.(event.pointerId);

    if (drag.moved) return;

    setPointer(event);
    const nodeIndex = findNode();
    if (nodeIndex >= 0) {
      const domain = domains[nodeIndex];
      applyFilter(domain.filter, { scroll: true, label: domain.name });
    } else if (cast(coreMesh)) {
      pulse = 1;
    }
  });

  hero.addEventListener('pointercancel', () => {
    drag.active = false;
  });

  hero.addEventListener('pointerleave', () => {
    if (!drag.active) {
      setHoveredNode(-1);
      hero.style.cursor = 'grab';
    }
  });

  window.addEventListener('scroll', () => {
    const rect = hero.getBoundingClientRect();
    scrollShift = clamp(-rect.top / Math.max(rect.height, 1), -1, 1);
  }, { passive: true });

  window.addEventListener('portfolio:filter', (event) => {
    const filter = event.detail.filter;
    labels.forEach((label, index) => {
      label.classList.toggle('is-active', filter !== 'all' && domains[index].filter === filter);
    });
  });

  const draw = () => {
    const delta = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    pointer.x += (pointer.tx - pointer.x) * Math.min(1, delta * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, delta * 3);

    if (!drag.active) {
      drag.tx = clamp(drag.tx + drag.vx, -1.6, 1.6);
      drag.ty = clamp(drag.ty + drag.vy, -0.85, 0.85);
      drag.vx *= 0.94;
      drag.vy *= 0.94;
      if (Math.abs(drag.vx) < 0.0005) drag.vx = 0;
      if (Math.abs(drag.vy) < 0.0005) drag.vy = 0;
    }

    drag.x += (drag.tx - drag.x) * Math.min(1, delta * 6);
    drag.y += (drag.ty - drag.y) * Math.min(1, delta * 6);

    world.rotation.y = elapsed * 0.11 + pointer.x * 0.28 + drag.x;
    world.rotation.x = clamp(pointer.y * 0.16 + drag.y + scrollShift * 0.25, -0.9, 0.9);

    core.rotation.x += delta * 0.1;
    core.rotation.y -= delta * 0.15;
    inner.rotation.y -= delta * 0.24;
    inner.rotation.x += delta * 0.12;

    orbits.forEach((orbit) => {
      orbit.group.rotation.y += delta * orbit.precess;
    });

    satellites.forEach((satellite) => {
      const { orbit } = satellite;
      const speedVariation = 1 + 0.12 * Math.cos(satellite.angle);
      satellite.angle += delta * satellite.speed * speedVariation;
      satellite.mesh.position.set(
        Math.cos(satellite.angle) * orbit.radiusX,
        Math.sin(satellite.angle * 2) * 0.03,
        Math.sin(satellite.angle) * orbit.radiusZ
      );
      satellite.mesh.rotation.x += delta;
      satellite.mesh.rotation.y += delta * 0.7;
    });

    particles.rotation.y = elapsed * 0.014;
    particles.rotation.x = Math.sin(elapsed * 0.1) * 0.05;

    if (pulse > 0) {
      pulse = Math.max(0, pulse - delta * 1.5);
      core.scale.setScalar(1 + Math.sin(pulse * Math.PI) * 0.18);
      coreMaterial.emissiveIntensity = 0.55 + pulse * 1.4;
    }

    labels.forEach((label, index) => {
      nodes[index].getWorldPosition(projected);
      projected.project(camera);

      const x = (projected.x * 0.5 + 0.5) * canvas.clientWidth;
      const y = (-projected.y * 0.5 + 0.5) * canvas.clientHeight;
      const onScreen = projected.z < 1 && x > -70 && x < canvas.clientWidth + 70 && y > -40 && y < canvas.clientHeight + 40;

      label.classList.toggle('is-visible', onScreen);
      if (onScreen) label.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });

    renderer.render(scene, camera);
  };

  const tick = () => {
    frame = requestAnimationFrame(tick);
    draw();
  };

  const start = () => {
    if (frame !== null || reduceMotion.matches || document.hidden || !visible) return;
    clock.getDelta();
    frame = requestAnimationFrame(tick);
  };

  const stop = () => {
    if (frame === null) return;
    cancelAnimationFrame(frame);
    frame = null;
  };

  resize();

  if (reduceMotion.matches) {
    draw();
  } else {
    start();
  }

  window.addEventListener('resize', resize);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(hero);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) start();
      else stop();
    }, { threshold: 0 }).observe(hero);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) {
      stop();
      draw();
    } else {
      start();
    }
  });

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    stop();
  });

  canvas.addEventListener('webglcontextrestored', () => {
    resize();
    start();
  });
}

// ── Boot ──

initTheme();
initPalette();
initHeader();
initReveal();
initTilt();
initFilters();
initCaseStudies();
initContactForm();
initPhone();
initYear();
initHeroScene();
