/* ============================================
   KHAIPN Portfolio – main.js
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ============ NAVBAR SCROLL EFFECT ============ */
  const header = document.getElementById('header');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;
    if (currentScroll > 80) {
      header.style.boxShadow = '0 4px 0 #000';
    } else {
      header.style.boxShadow = '0 3px 0 #000';
    }
    lastScroll = currentScroll;
  }, { passive: true });

  /* ============ MOBILE HAMBURGER ============ */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = hamburger.querySelectorAll('span');
    if (navLinks.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity = '1';
      spans[2].style.transform = '';
    }
  });

  // Close menu on nav link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      const spans = hamburger.querySelectorAll('span');
      spans[0].style.transform = '';
      spans[1].style.opacity = '1';
      spans[2].style.transform = '';
    });
  });

  /* ============ ACTIVE NAV LINK ON SCROLL ============ */
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-link');

  const activateLink = () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 90;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });
    navItems.forEach(link => {
      link.style.background = '';
      link.style.color = '';
      if (link.getAttribute('href') === `#${current}`) {
        link.style.background = '#1789FC';
        link.style.color = '#fff';
      }
    });
  };

  window.addEventListener('scroll', activateLink, { passive: true });

  /* ============ SCROLL TO TOP ============ */
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ============ INTERSECTION OBSERVER (AOS-like animations) ============ */
  const animElements = document.querySelectorAll('[data-aos]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.aosDelay || 0;
        setTimeout(() => {
          entry.target.classList.add('aos-animate');
        }, parseInt(delay));
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  animElements.forEach(el => observer.observe(el));

  /* ============ CONTACT FORM ============ */
  const form = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const submitText = document.getElementById('submitText');
  const submitLoader = document.getElementById('submitLoader');
  const successModal = document.getElementById('successModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  // Real-time validation
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const msgInput = document.getElementById('message');
  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const msgError = document.getElementById('messageError');

  const validateName = () => {
    if (!nameInput.value.trim()) {
      nameError.textContent = 'Please enter your name.';
      nameInput.classList.add('error');
      return false;
    }
    nameError.textContent = '';
    nameInput.classList.remove('error');
    return true;
  };

  const validateEmail = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailInput.value.trim()) {
      emailError.textContent = 'Please enter your email.';
      emailInput.classList.add('error');
      return false;
    }
    if (!emailRegex.test(emailInput.value)) {
      emailError.textContent = 'Please enter a valid email address.';
      emailInput.classList.add('error');
      return false;
    }
    emailError.textContent = '';
    emailInput.classList.remove('error');
    return true;
  };

  const validateMsg = () => {
    if (!msgInput.value.trim() || msgInput.value.trim().length < 10) {
      msgError.textContent = 'Please enter a message (at least 10 characters).';
      msgInput.classList.add('error');
      return false;
    }
    msgError.textContent = '';
    msgInput.classList.remove('error');
    return true;
  };

  nameInput.addEventListener('blur', validateName);
  emailInput.addEventListener('blur', validateEmail);
  msgInput.addEventListener('blur', validateMsg);
  nameInput.addEventListener('input', () => { if (nameInput.classList.contains('error')) validateName(); });
  emailInput.addEventListener('input', () => { if (emailInput.classList.contains('error')) validateEmail(); });
  msgInput.addEventListener('input', () => { if (msgInput.classList.contains('error')) validateMsg(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isMsgValid = validateMsg();

    if (!isNameValid || !isEmailValid || !isMsgValid) return;

    // Loading state
    submitBtn.disabled = true;
    submitText.style.display = 'none';
    submitLoader.style.display = 'inline-flex';

    try {
      // POST to Web3Forms API — access_key comes from the hidden input in the form
      const formData = new FormData(form);
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });
      const data = await response.json();

      if (data.success) {
        form.reset();
        openModal();
      } else {
        // Show error inline
        const errEl = document.getElementById('messageError');
        errEl.textContent = data.message || 'Something went wrong. Please try again.';
      }
    } catch (err) {
      const errEl = document.getElementById('messageError');
      errEl.textContent = 'Network error. Please check your connection and try again.';
    } finally {
      submitBtn.disabled = false;
      submitText.style.display = 'inline';
      submitLoader.style.display = 'none';
    }
  });

  /* ============ MODAL ============ */
  const openModal = () => {
    successModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    modalCloseBtn.focus();
  };

  const closeModal = () => {
    successModal.classList.remove('active');
    document.body.style.overflow = '';
  };

  modalCloseBtn.addEventListener('click', closeModal);

  successModal.addEventListener('click', (e) => {
    if (e.target === successModal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && successModal.classList.contains('active')) {
      closeModal();
    }
  });

  /* ============ SMOOTH SCROLL FOR ALL ANCHORS ============ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 72;
        const targetPos = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: targetPos, behavior: 'smooth' });
      }
    });
  });

  /* ============ ADD AOS ATTRIBUTES DYNAMICALLY ============ */
  const addAOS = (selector, attr, delay = 0) => {
    const el = document.querySelector(selector);
    if (el) {
      el.setAttribute('data-aos', attr);
      if (delay) el.setAttribute('data-aos-delay', delay);
    }
  };
  const addAOSAll = (selector, attr, baseDelay = 0, step = 100) => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.setAttribute('data-aos', attr);
      el.setAttribute('data-aos-delay', baseDelay + i * step);
    });
  };

  addAOS('.hero-badge', 'fade-up', 0);
  addAOS('.hero-title', 'fade-up', 100);
  addAOS('.hero-sub', 'fade-up', 200);
  addAOS('.hero-cta', 'fade-up', 300);
  addAOS('.hero-stats', 'fade-up', 400);
  addAOS('.hero-illustration', 'fade-left', 200);

  addAOS('.about-card', 'fade-up', 100);

  addAOSAll('.skill-card', 'fade-up', 0, 120);
  addAOSAll('.project-card', 'zoom-in', 0, 120);

  addAOS('.contact-info-card', 'fade-right', 0);
  addAOS('.contact-form', 'fade-left', 150);

  // Re-observe after adding attributes
  animElements.forEach(el => observer.observe(el));
  document.querySelectorAll('[data-aos]').forEach(el => observer.observe(el));

  /* ============ TYPING EFFECT ON HERO TITLE ============ */
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    heroTitle.style.borderRight = '3px solid #1789FC';
    heroTitle.style.animation = 'none';
    setTimeout(() => {
      heroTitle.style.borderRight = 'none';
    }, 2500);
  }

});
