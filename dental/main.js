document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 0. 로컬 저장소(LocalStorage) 기반의 무서버 CMS 데이터 바인딩
  // ==========================================
  const initCMS = () => {
    // 로컬 저장소에서 관리자가 저장한 JSON 데이터를 불러옴
    const rawData = localStorage.getItem('dental_cms_data');
    if (!rawData) return; // 저장된 데이터가 없으면 기본 HTML 하드코딩 상태 유지
    
    try {
      const data = JSON.parse(rawData);
      
      // 메인 홈 화면 슬로건 타이틀 동적 대입
      const heroTitle = document.getElementById('cms-hero-title');
      if (heroTitle && data.heroTitle) {
        heroTitle.innerHTML = data.heroTitle.replace(/\n/g, '<br>'); // 줄바꿈 치환 적용
      }
      
      // 메인 서브 요약 설명글 대입
      const heroDesc = document.getElementById('cms-hero-desc');
      if (heroDesc && data.heroDesc) {
        heroDesc.innerText = data.heroDesc;
      }
      
      // 상단 헤더 및 퀵메뉴 연락처 바인딩
      const phone = document.getElementById('cms-phone');
      if (phone && data.phone) {
        phone.innerText = data.phone;
      }
      
      // 평일 진료 시간 대입
      const hoursWeek = document.getElementById('cms-hours-week');
      if (hoursWeek && data.hoursWeek) {
        hoursWeek.innerText = data.hoursWeek;
      }
      
      // 토요일 진료 시간 대입
      const hoursSat = document.getElementById('cms-hours-sat');
      if (hoursSat && data.hoursSat) {
        hoursSat.innerText = data.hoursSat;
      }
      
      // 푸터 주소 영역 바인딩
      const addressFooter = document.getElementById('cms-address-footer');
      if (addressFooter && data.address) {
        addressFooter.innerHTML = `<strong>주소:</strong> ${data.address}`;
      }
      
      // 푸터 연락처 영역 바인딩
      const phoneFooter = document.getElementById('cms-phone-footer');
      if (phoneFooter && data.phone) {
        phoneFooter.innerHTML = `<strong>문의:</strong> ${data.phone}`;
      }
    } catch (e) {
      console.error('CMS data parsing failed', e);
    }
  };
  
  initCMS();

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

  // ==========================================
  // 5. Admin Dashboard Logic
  // ==========================================
  const authOverlay = document.getElementById('auth-overlay');
  const authForm = document.getElementById('auth-form');
  const authPassword = document.getElementById('auth-password');
  const authError = document.getElementById('auth-error');

  if (authOverlay) {
    if (sessionStorage.getItem('dental_admin_logged_in') === 'true') {
      authOverlay.classList.add('hidden');
    }

    if (authForm) {
      authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pwd = authPassword.value;
        if (pwd === '1234') {
          sessionStorage.setItem('dental_admin_logged_in', 'true');
          authOverlay.classList.add('hidden');
          authPassword.value = '';
          authError.style.display = 'none';
        } else {
          authError.style.display = 'block';
          authPassword.value = '';
          authPassword.focus();
        }
      });
    }
  }

  const cmsForm = document.getElementById('cms-form');
  if (cmsForm) {
    const inputHeroTitle = document.getElementById('input-hero-title');
    const inputHeroDesc = document.getElementById('input-hero-desc');
    const inputPhone = document.getElementById('input-phone');
    const inputAddress = document.getElementById('input-address');
    const inputHoursWeek = document.getElementById('input-hours-week');
    const inputHoursSat = document.getElementById('input-hours-sat');

    const rawData = localStorage.getItem('dental_cms_data');
    if (rawData) {
      try {
        const data = JSON.parse(rawData);
        if (inputHeroTitle) inputHeroTitle.value = data.heroTitle || '';
        if (inputHeroDesc) inputHeroDesc.value = data.heroDesc || '';
        if (inputPhone) inputPhone.value = data.phone || '';
        if (inputAddress) inputAddress.value = data.address || '';
        if (inputHoursWeek) inputHoursWeek.value = data.hoursWeek || '';
        if (inputHoursSat) inputHoursSat.value = data.hoursSat || '';
      } catch (e) {
        console.error('Failed to load CMS data into form', e);
      }
    }

    const saveBtn = document.getElementById('cms-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const dataToSave = {
          heroTitle: inputHeroTitle ? inputHeroTitle.value : '',
          heroDesc: inputHeroDesc ? inputHeroDesc.value : '',
          phone: inputPhone ? inputPhone.value : '',
          address: inputAddress ? inputAddress.value : '',
          hoursWeek: inputHoursWeek ? inputHoursWeek.value : '',
          hoursSat: inputHoursSat ? inputHoursSat.value : ''
        };

        localStorage.setItem('dental_cms_data', JSON.stringify(dataToSave));
        
        const originalText = saveBtn.innerText;
        saveBtn.innerText = '저장 완료 및 적용됨!';
        saveBtn.style.backgroundColor = '#2e7d32';

        setTimeout(() => {
          saveBtn.innerText = originalText;
          saveBtn.style.backgroundColor = '';
        }, 2000);
      });
    }

    const resetBtn = document.getElementById('cms-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm('모든 설정을 기본값으로 복원하시겠습니까?')) {
          localStorage.removeItem('dental_cms_data');
          window.location.reload();
        }
      });
    }
  }
});
