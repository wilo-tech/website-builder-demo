document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. Global Navigation & Header Scroll
  // ==========================================
  const header = document.querySelector('.header');
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  const navItems = document.querySelectorAll('.nav-item');

  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll);
  handleScroll();

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      }
    });
  }

  // Set active nav link based on location path
  const currentPath = window.location.pathname;
  navItems.forEach(item => {
    const link = item.querySelector('a');
    if (link) {
      const linkPath = link.getAttribute('href');
      if (currentPath.endsWith(linkPath) || 
          (currentPath.endsWith('/') && linkPath === 'index.html')) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    }
  });

  // ==========================================
  // 2. Services Page: FAQ Accordion Toggle
  // ==========================================
  const faqQuestions = document.querySelectorAll('.faq-question');

  if (faqQuestions.length > 0) {
    faqQuestions.forEach(question => {
      question.addEventListener('click', () => {
        const item = question.parentElement;
        const answer = item.querySelector('.faq-answer');
        const isActive = item.classList.contains('active');

        // Close all other FAQ items first
        document.querySelectorAll('.faq-item').forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
            otherItem.querySelector('.faq-answer').style.maxHeight = '0px';
            otherItem.querySelector('.faq-answer').style.opacity = '0';
          }
        });

        // Toggle current FAQ item
        if (isActive) {
          item.classList.remove('active');
          answer.style.maxHeight = '0px';
          answer.style.opacity = '0';
        } else {
          item.classList.add('active');
          // Dynamically calculate scroll height for smooth expansion animation
          answer.style.maxHeight = answer.scrollHeight + 'px';
          answer.style.opacity = '1';
        }
      });
    });
  }

  // ==========================================
  // 3. Services Page: Consultation Form Submit
  // ==========================================
  const consultationForm = document.querySelector('.consultation-form');
  if (consultationForm) {
    consultationForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const submitBtn = consultationForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerText;

      submitBtn.innerText = '신청 예약 등록 중...';
      submitBtn.disabled = true;
      submitBtn.style.backgroundColor = 'var(--accent-blue)';

      setTimeout(() => {
        submitBtn.innerText = '예약 신청 완료! (확인 문자 발송)';
        submitBtn.style.backgroundColor = '#2e7d32'; // Green success

        consultationForm.reset();

        setTimeout(() => {
          submitBtn.innerText = originalText;
          submitBtn.disabled = false;
          submitBtn.style.backgroundColor = '';
        }, 3000);
      }, 1500);
    });
  }

  // ==========================================
  // 4. Scroll Reveal Animations
  // ==========================================
  const revealElements = document.querySelectorAll(
    '.trust-card, .intro-grid, .service-card, .quick-card, .doctor-grid, .facility-card, .step-card, .detail-service-item, .faq-item, .consultation-container'
  );

  const revealOnScroll = () => {
    const triggerBottom = window.innerHeight * 0.85;

    revealElements.forEach(el => {
      const elTop = el.getBoundingClientRect().top;
      if (elTop < triggerBottom) {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
      }
    });
  };

  revealElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
  });

  window.addEventListener('scroll', revealOnScroll);
  revealOnScroll();
});
