document.addEventListener('DOMContentLoaded', () => {
  // 1. Theme Toggle (Obsidian Dark default <-> Clean Light)
  const htmlEl = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('portfolio-theme');
  const initialTheme = savedTheme === 'light' ? 'light' : 'dark';

  const applyTheme = (theme) => {
    htmlEl.setAttribute('data-theme', theme);
    if (themeToggle) {
      const icon = themeToggle.querySelector('i');
      if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
      }
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
  };

  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      localStorage.setItem('portfolio-theme', nextTheme);
    });
  }

  // 2. Typing Animation
  const typingTarget = document.querySelector('.typing-animation');
  const words = [
    'Software Engineer',
    'MERN Stack Developer',
    'Cloud-Native & AWS Engineer',
    'DevOps & Quality Specialist',
  ];

  if (typingTarget) {
    let wordIndex = 0;
    let charIndex = words[0].length;
    let isDeleting = false;

    const tick = () => {
      const currentWord = words[wordIndex];
      if (!isDeleting) {
        charIndex += 1;
        typingTarget.textContent = currentWord.slice(0, charIndex);
        if (charIndex >= currentWord.length) {
          isDeleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 75);
      } else {
        charIndex -= 1;
        typingTarget.textContent = currentWord.slice(0, charIndex);
        if (charIndex <= 0) {
          isDeleting = false;
          wordIndex = (wordIndex + 1) % words.length;
          setTimeout(tick, 350);
          return;
        }
        setTimeout(tick, 40);
      }
    };

    setTimeout(tick, 1400);
  }

  // 3. Mobile Navigation Toggle (with icon swap, outside-click & Escape close)
  const menuToggle = document.getElementById('menu-toggle');
  const menuIcon = document.getElementById('bar');
  const primaryNav = document.getElementById('primary-nav');
  const navLinks = document.querySelectorAll('.nav-link');

  const setMenuState = (open) => {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.toggle('active', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    if (menuIcon) {
      menuIcon.className = open ? 'bx bx-x' : 'bx bx-menu';
    }
  };

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = !primaryNav.classList.contains('active');
      setMenuState(isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('click', (event) => {
      if (
        primaryNav.classList.contains('active') &&
        !primaryNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuState(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('active')) {
        setMenuState(false);
        menuToggle.focus();
      }
    });
  }

  // 4. Active Navigation Highlighting on Scroll
  const sections = document.querySelectorAll('main section[id]');
  if (sections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  // 5. Skill Category Filter Tabs
  const filterButtons = document.querySelectorAll('.filter-btn');
  const skillCards = document.querySelectorAll('.skill-category-card');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.getAttribute('data-filter');

      filterButtons.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');

      skillCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const shouldShow = selected === 'all' || category === selected;
        card.classList.remove('is-filtering');
        card.classList.toggle('is-hidden', !shouldShow);
        if (shouldShow) {
          void card.offsetWidth;
          card.classList.add('is-filtering');
          card.classList.add('visible');
        }
      });
    });
  });

  // 6. Scroll Reveal Animation (mobile-safe threshold + immediate viewport reveal)
  const revealElements = document.querySelectorAll('.reveal');
  const revealInViewport = () => {
    const viewLimit = window.innerHeight * 0.96;
    revealElements.forEach((el) => {
      if (!el.classList.contains('visible') && el.getBoundingClientRect().top <= viewLimit) {
        el.classList.add('visible');
      }
    });
  };

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px -20px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
    revealInViewport();
  } else {
    revealElements.forEach((el) => el.classList.add('visible'));
  }

  // 7. Copy Email Button
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email') || 'lakshmanahm01@gmail.com';
      const label = copyBtn.querySelector('span');
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.classList.add('copied');
        if (label) label.textContent = 'Copied!';
        setTimeout(() => {
          copyBtn.classList.remove('copied');
          if (label) label.textContent = 'Copy';
        }, 2000);
      } catch (err) {
        if (label) label.textContent = email;
      }
    });
  }

  // 8. Async Contact Form Submission (Formspree)
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      formStatus.classList.remove('error');
      formStatus.textContent = 'Sending message...';

      const formData = new FormData(contactForm);
      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });

        if (response.ok) {
          formStatus.textContent = 'Thanks for reaching out! Your message has been sent.';
          contactForm.reset();
        } else {
          formStatus.classList.add('error');
          formStatus.textContent =
            'Unable to send right now. Please email lakshmanahm01@gmail.com directly.';
        }
      } catch (error) {
        formStatus.classList.add('error');
        formStatus.textContent =
          'Network error. Please email lakshmanahm01@gmail.com directly.';
      }
    });
  }

  // 9. Dynamic Footer Year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
