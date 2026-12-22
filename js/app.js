/* ==========================================================================
   WEBS NOVA LABS — Shared Interactions & Progressive Enhancements
   Lightweight, accessible, respects prefers-reduced-motion.
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Sticky Header Scroll State */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* 2. Mobile Navigation Drawer */
  const navToggle = document.querySelector('.nav-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  if (navToggle && mobileDrawer) {
    const closeDrawer = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      mobileDrawer.classList.remove('open');
      document.body.style.overflow = '';
    };

    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.classList.toggle('open', !expanded);
      document.body.style.overflow = !expanded ? 'hidden' : '';
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        closeDrawer();
        navToggle.focus();
      }
    });
  }

  /* 3. Scroll-Triggered Reveal Animations */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if (revealItems.length) {
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('revealed'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const delay = entry.target.getAttribute('data-delay');
              if (delay) entry.target.style.transitionDelay = delay + 'ms';
              entry.target.classList.add('revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealItems.forEach((el) => observer.observe(el));
    }
  }

  /* 4. Subtle Hero Orbital Mouse Parallax (desktop pointer only) */
  const orbitalWrap = document.querySelector('.orbital-core-wrap');
  const hero = document.querySelector('.hero');
  if (orbitalWrap && hero && !prefersReduced && window.matchMedia('(pointer: fine)').matches) {
    let rafId = null;
    let tx = 0;
    let ty = 0;

    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          orbitalWrap.style.transform = `rotateY(${tx.toFixed(2)}deg) rotateX(${ty.toFixed(2)}deg)`;
          rafId = null;
        });
      }
    }, { passive: true });

    hero.addEventListener('pointerleave', () => {
      orbitalWrap.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  /* 5. Reusable Filter Tabs (Services / Portfolio / Blog) */
  document.querySelectorAll('[data-filter-group]').forEach((group) => {
    const groupName = group.getAttribute('data-filter-group');
    const items = document.querySelectorAll(`[data-filter-item="${groupName}"]`);
    const buttons = group.querySelectorAll('[data-filter]');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = btn.getAttribute('data-filter');
        buttons.forEach((b) => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-selected', String(b === btn));
        });
        items.forEach((item) => {
          const cat = item.getAttribute('data-category') || '';
          const match = value === 'all' || cat.split(',').map((s) => s.trim()).includes(value);
          item.classList.toggle('is-hidden', !match);
        });
      });
    });
  });

  /* 6. FAQ Accordion */
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-a');
      const isOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item.open').forEach((openItem) => {
        if (openItem !== item) {
          openItem.classList.remove('open');
          openItem.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
          openItem.querySelector('.faq-a').style.maxHeight = null;
        }
      });

      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      answer.style.maxHeight = !isOpen ? answer.scrollHeight + 'px' : null;
    });
  });

  /* 7. Article Reader Modal */
  const modal = document.getElementById('articleModal');
  if (modal) {
    const modalTitle = document.getElementById('modalTitle');
    const modalMeta = document.getElementById('modalMeta');
    const modalBody = document.getElementById('modalBody');
    const closeBtn = modal.querySelector('.modal-close');

    const closeModal = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-article]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const card = trigger.closest('.blog-card');
        if (!card) return;
        const tpl = card.querySelector('template.article-content');
        modalTitle.textContent = card.querySelector('h3').textContent;
        modalMeta.textContent = card.querySelector('.blog-meta').textContent.trim();
        modalBody.innerHTML = tpl ? tpl.innerHTML : `<p>${card.querySelector('p').textContent}</p>`;
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
  }

  /* 7b. Portfolio Concept Detail Modal (with URL hash deep-linking) */
  const conceptModal = document.getElementById('conceptModal');
  if (conceptModal) {
    const cTitle = document.getElementById('conceptModalTitle');
    const cCat = document.getElementById('conceptModalCat');
    const cBody = document.getElementById('conceptModalBody');
    const cClose = conceptModal.querySelector('.modal-close');
    let lastConceptTrigger = null;

    const closeConceptModal = () => {
      conceptModal.classList.remove('open');
      conceptModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (window.location.hash.startsWith('#concept-')) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      if (lastConceptTrigger) {
        lastConceptTrigger.focus();
        lastConceptTrigger = null;
      }
    };

    const openConceptFromCard = (card, trigger) => {
      if (!card) return;
      const tpl = card.querySelector('template.concept-detail');
      const heading = card.querySelector('h3');
      const cat = card.querySelector('.service-cat');
      cTitle.textContent = heading ? heading.textContent : '';
      cCat.textContent = cat ? `${cat.textContent} · Demonstration Concept` : 'Demonstration Concept';
      cBody.innerHTML = tpl ? tpl.innerHTML : `<p>${card.querySelector('p')?.textContent || ''}</p>`;
      lastConceptTrigger = trigger || card.querySelector('[data-concept]') || null;
      conceptModal.classList.add('open');
      conceptModal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      cClose.focus();
    };

    document.querySelectorAll('[data-concept]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.portfolio-card');
        if (card && card.id) {
          history.replaceState(null, '', `#${card.id}`);
        }
        openConceptFromCard(card, btn);
      });
    });

    cClose.addEventListener('click', closeConceptModal);
    conceptModal.addEventListener('click', (e) => {
      if (e.target === conceptModal) closeConceptModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && conceptModal.classList.contains('open')) closeConceptModal();
    });

    if (window.location.hash.startsWith('#concept-')) {
      const targetCard = document.getElementById(window.location.hash.slice(1));
      if (targetCard && targetCard.classList.contains('portfolio-card')) {
        openConceptFromCard(targetCard, null);
      }
    }
  }

  /* 8. Validated Contact / Inquiry Form */
  document.querySelectorAll('form[data-validate]').forEach((form) => {
    const status = form.querySelector('.form-status');

    const setFieldError = (field, message) => {
      const wrap = field.closest('.form-field');
      if (!wrap) return;
      const err = wrap.querySelector('.field-error');
      wrap.classList.toggle('has-error', Boolean(message));
      if (err && message) err.textContent = message;
      field.setAttribute('aria-invalid', message ? 'true' : 'false');
    };

    const validateField = (field) => {
      const val = field.value.trim();
      if (field.hasAttribute('required') && !val) {
        setFieldError(field, 'This field is required.');
        return false;
      }
      if (field.type === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        setFieldError(field, 'Please enter a valid email address.');
        return false;
      }
      if (field.tagName === 'TEXTAREA' && field.hasAttribute('required') && val.length < 15) {
        setFieldError(field, 'Please share at least a brief sentence (15+ characters).');
        return false;
      }
      setFieldError(field, '');
      return true;
    };

    form.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.closest('.form-field')?.classList.contains('has-error')) {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      let firstInvalid = null;
      form.querySelectorAll('input, select, textarea').forEach((field) => {
        if (!validateField(field)) {
          valid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const nameInput = form.querySelector('input[name="name"]');
      const senderName = nameInput ? nameInput.value.trim() : 'there';
      form.reset();
      if (status) {
        status.className = 'form-status success';
        status.textContent = `Thank you, ${senderName}. Your project brief has been validated and captured for this front-end demonstration. Connect your preferred form endpoint or email API to receive live submissions.`;
      }
    });
  });

  /* 9. Pre-select service on Contact page via ?service=... */
  const serviceParam = new URLSearchParams(window.location.search).get('service');
  const serviceSelect = document.getElementById('service');
  if (serviceParam && serviceSelect) {
    Array.from(serviceSelect.options).forEach((opt) => {
      if (opt.value === serviceParam || opt.textContent.toLowerCase().includes(serviceParam.toLowerCase())) {
        serviceSelect.value = opt.value;
      }
    });
  }
})();
