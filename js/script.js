/* MotionHQ — vanilla JS interactions */
(function () {
  'use strict';

  /* ---------- Nav scroll state ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 8) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  const toggle = document.getElementById('navToggle');
  const mobile = document.getElementById('navMobile');
  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      mobile.hidden = false;
      requestAnimationFrame(() => (mobile.style.display = 'flex'));
    } else {
      mobile.style.display = '';
      mobile.hidden = true;
    }
  };
  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });
  mobile.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));

  /* ---------- Smooth scroll fallback (browsers ignoring CSS) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id && id.length > 1) {
        const el = document.querySelector(id);
        if (el) {
          e.preventDefault();
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* ---------- Count-up numbers ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const target = parseFloat(el.getAttribute('data-count')) || 0;
    const duration = 1400;
    const start = performance.now();
    const isInt = Number.isInteger(target);
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = target * eased;
      el.textContent = isInt ? Math.round(value).toLocaleString() : value.toFixed(1);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            cio.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach((el) => (el.textContent = el.getAttribute('data-count')));
  }

  /* ---------- FAQ: single-open accordion ---------- */
  const items = document.querySelectorAll('.faq details');
  items.forEach((d) => {
    d.addEventListener('toggle', () => {
      if (d.open) items.forEach((o) => o !== d && (o.open = false));
    });
  });

  /* ---------- Contact form (Web3Forms) ---------- */
  const contactForm = document.getElementById('contactForm');
  const contactStatus = document.getElementById('contactStatus');
  const contactSubmit = document.getElementById('contactSubmit');

  if (contactForm && contactStatus && contactSubmit) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const formData = new FormData(contactForm);
      const accessKey = (formData.get('access_key') || '').toString().trim();

      if (!accessKey || accessKey === '864e7ca4-c4ed-496e-94eb-84a8be697319') {
        contactStatus.textContent = 'Web3Forms access key is not configured yet. Please add your access key to the form.';
        contactStatus.className = 'form-status error';
        contactStatus.hidden = false;
        return;
      }

      const defaultBtnText = contactSubmit.textContent;
      contactSubmit.disabled = true;
      contactSubmit.textContent = 'Sending...';
      contactStatus.hidden = true;

      try {
        const payload = Object.fromEntries(formData.entries());
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });
        const result = await response.json();

        if (response.ok && result.success) {
          contactStatus.textContent = 'Thanks for reaching out! Your message has been sent and we will reply shortly.';
          contactStatus.className = 'form-status success';
          contactStatus.hidden = false;
          contactForm.reset();
        } else {
          throw new Error(result.message || 'Unable to send message.');
        }
      } catch (err) {
        contactStatus.textContent = err.message || 'Something went wrong. Please try again.';
        contactStatus.className = 'form-status error';
        contactStatus.hidden = false;
      } finally {
        contactSubmit.disabled = false;
        contactSubmit.textContent = defaultBtnText;
      }
    });
  }

  /* ---------- Year ---------- */
  const year = new Date().getFullYear();
  document.querySelectorAll('[data-year]').forEach((n) => (n.textContent = year));
})();

const ADMIN_URL = 'https://admin.motionhq.site';
// const ADMIN_URL = 'http://localhost:4200';

function redirectToLogin() {
  window.location.href = ADMIN_URL + "/login";

}