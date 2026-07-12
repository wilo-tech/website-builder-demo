document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. Mobile Menu Hamburger Toggle
  // ==========================================
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('active');
      hamburger.classList.toggle('active');
      
      // Animate hamburger lines
      const spans = hamburger.querySelectorAll('span');
      if (hamburger.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
        
        // Fullscreen overlay style for nav-links on mobile
        navLinks.style.display = 'flex';
        navLinks.style.flexDirection = 'column';
        navLinks.style.position = 'fixed';
        navLinks.style.top = '80px';
        navLinks.style.left = '0';
        navLinks.style.width = '100%';
        navLinks.style.height = 'calc(100vh - 80px)';
        navLinks.style.backgroundColor = 'rgba(5, 6, 10, 0.95)';
        navLinks.style.backdropFilter = 'blur(20px)';
        navLinks.style.padding = '4rem 2rem';
        navLinks.style.alignItems = 'center';
        navLinks.style.gap = '2rem';
        navLinks.style.zIndex = '999';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
        
        navLinks.style.display = '';
      }
    });
  }

  // ==========================================
  // 2. Global Header Scroll Effect
  // ==========================================
  const header = document.querySelector('.header');
  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll);
  handleScroll();

  // ==========================================
  // 3. 메인 히어로 3D 글래스 카드 마우스 무브 입체 회전 효과
  // ==========================================
  const heroCard = document.querySelector('.card-3d-wrapper');
  if (heroCard) {
    heroCard.addEventListener('mousemove', (e) => {
      const rect = heroCard.getBoundingClientRect();
      // 카드의 정중앙 좌표 기준 마우스 상대적 오프셋 거리 산출
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      // X축 회전은 세로축(y) 기준, Y축 회전은 가로축(x) 기준으로 기울임 비율 연산 (최대 25도)
      const rotateX = -(y / rect.height) * 25;
      const rotateY = (x / rect.width) * 25;
      
      heroCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      
      // 마우스 좌표 각도에 상응해 휘는 HSL 네온 보더 그라데이션 선언
      const neonColor1 = `hsl(${185 + rotateY * 2}, 100%, 50%)`;
      const neonColor2 = `hsl(${275 - rotateX * 2}, 100%, 60%)`;
      const innerCard = heroCard.querySelector('.card-3d');
      if (innerCard) {
        innerCard.style.borderImage = `linear-gradient(${135 + rotateY * 2}deg, ${neonColor1}, ${neonColor2}) 1`;
      }
    });
    
    heroCard.addEventListener('mouseleave', () => {
      // 마우스 탈출 시 스냅 복귀 트랜지션 선언
      heroCard.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      heroCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
      
      const innerCard = heroCard.querySelector('.card-3d');
      if (innerCard) {
        innerCard.style.borderImage = '';
      }
    });
 
    heroCard.addEventListener('mouseenter', () => {
      // 마우스 진입 시 실시간 마우스 트래킹을 차단하는 딜레이 억제를 위해 트랜지션 해제
      heroCard.style.transition = 'none';
    });
  }

  // ==========================================
  // 4. 워크 포트폴리오 갤러리 카드 3D 틸트 & 패럴랙스
  // ==========================================
  const workCards = document.querySelectorAll('.work-card');
  workCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      const rotateX = -(y / rect.height) * 12; // 최대 12도 미끄러지듯 기울임
      const rotateY = (x / rect.width) * 12;
      
      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      
      // [패럴랙스 입체 기법] 카드 눕기 동작 시 글씨/배지가 카드보다 앞으로 튀어나오게(translateZ) 뎁스 분할
      const img = card.querySelector('.work-img-box img');
      const tag = card.querySelector('.work-tag');
      const title = card.querySelector('.work-title');
      
      if (img) img.style.transform = `scale(1.08) translate(${-rotateY * 0.5}px, ${rotateX * 0.5}px)`; // 백그라운드 줌 & 스텝 반전
      if (tag) tag.style.transform = `translateZ(20px) translate(${-rotateY * 0.3}px, ${rotateX * 0.3}px)`; // 태그 20px 공중부양
      if (title) title.style.transform = `translateZ(30px) translate(${-rotateY * 0.5}px, ${rotateX * 0.5}px)`; // 타이틀 30px 공중부양
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.4s ease, border-color 0.3s';
      card.style.transform = 'rotateX(0deg) rotateY(0deg)'; // 원래 위치로 초기화
      
      const img = card.querySelector('.work-img-box img');
      const tag = card.querySelector('.work-tag');
      const title = card.querySelector('.work-title');
      
      if (img) {
        img.style.transition = 'transform 0.4s ease';
        img.style.transform = 'scale(1) translate(0, 0)';
      }
      if (tag) {
        tag.style.transition = 'transform 0.4s ease';
        tag.style.transform = 'translateZ(20px) translate(0, 0)';
      }
      if (title) {
        title.style.transition = 'transform 0.4s ease';
        title.style.transform = 'translateZ(30px) translate(0, 0)';
      }
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
      const img = card.querySelector('.work-img-box img');
      const tag = card.querySelector('.work-tag');
      const title = card.querySelector('.work-title');
      
      if (img) img.style.transition = 'none';
      if (tag) tag.style.transition = 'none';
      if (title) title.style.transition = 'none';
    });
  });

  // ==========================================
  // 5. Scroll Reveal Transitions
  // ==========================================
  const revealElements = document.querySelectorAll('.hero-text, .section-header, .work-card, .contact-meta, .contact-form');
  
  const revealOnScroll = () => {
    revealElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      const isVisible = (rect.top <= window.innerHeight * 0.85);
      
      if (isVisible) {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0) translateZ(0)';
      }
    });
  };

  // Set initial styles for scroll reveal
  revealElements.forEach(el => {
    if (!el.classList.contains('hero-text')) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
    }
  });

  window.addEventListener('scroll', revealOnScroll);
  revealOnScroll(); // trigger once on load
});
