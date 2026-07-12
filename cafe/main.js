document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. Global Navigation & Header Logic
  // ==========================================
  const header = document.querySelector('.header');
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  const navItems = document.querySelectorAll('.nav-item');

  // Change Header Style on Scroll
  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Run once in case page loads scrolled

  // Toggle Mobile Navigation
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });

    // Close menu when clicking outside or on a link
    document.addEventListener('click', (e) => {
      if (!hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      }
    });
  }

  // Set Active Navigation Item based on current path
  const currentPath = window.location.pathname;
  navItems.forEach(item => {
    const link = item.querySelector('a');
    if (link) {
      const linkPath = link.getAttribute('href');
      // Simple path matching
      if (currentPath.endsWith(linkPath) || 
          (currentPath.endsWith('/') && linkPath === 'index.html')) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    }
  });

  // ==========================================
  // 2. Menu Page: Category Filter Logic
  // ==========================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const menuCards = document.querySelectorAll('.menu-card');

  if (filterBtns.length > 0 && menuCards.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Remove active class from all buttons and add to clicked
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const category = btn.getAttribute('data-filter');

        menuCards.forEach(card => {
          const cardCategory = card.getAttribute('data-category');

          // Smooth animation transitions
          if (category === 'all' || cardCategory === category) {
            // Show card
            card.classList.remove('hidden');
            // Force browser reflow to trigger CSS animation
            void card.offsetWidth;
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          } else {
            // Hide card
            card.style.opacity = '0';
            card.style.transform = 'translateY(15px)';
            // Delay actual hiding until transition completes
            setTimeout(() => {
              card.classList.add('hidden');
            }, 300);
          }
        });
      });
    });
  }

  // ==========================================
  // 3. Contact Form Submission (Mock Feedbacks)
  // ==========================================
  const contactForm = document.querySelector('.contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerText;

      // Visual feedback loading state
      submitBtn.innerText = '전송 중...';
      submitBtn.disabled = true;
      submitBtn.style.backgroundColor = 'var(--accent-gold)';

      setTimeout(() => {
        submitBtn.innerText = '성공적으로 전송됨!';
        submitBtn.style.backgroundColor = '#2e7d32'; // Success Green

        // Reset form
        contactForm.reset();

        setTimeout(() => {
          submitBtn.innerText = originalText;
          submitBtn.disabled = false;
          submitBtn.style.backgroundColor = '';
        }, 3000);
      }, 1500);
    });
  }

  // ==========================================
  // 4. Scroll Reveal Placeholder Logic
  // ==========================================
  const revealElements = document.querySelectorAll('.intro-grid, .signature-card, .timeline-item, .location-grid, .contact-container');
  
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

  // Initialize scroll reveal styles
  revealElements.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(40px)';
  });

  window.addEventListener('scroll', revealOnScroll);
  // Run once to show elements already in view
  revealOnScroll();

  // ==========================================
  // 5. Naver Map API Initialization
  // ==========================================
  const mapElement = document.getElementById('map');
  if (mapElement && typeof naver !== 'undefined') {
    const latlng = new naver.maps.LatLng(37.5405528, 126.9205562); // Sangsu Station
    const mapOptions = {
      center: latlng,
      zoom: 16,
      zoomControl: true,
      zoomControlOptions: {
        position: naver.maps.Position.TOP_RIGHT
      }
    };
    const map = new naver.maps.Map('map', mapOptions);

    const marker = new naver.maps.Marker({
      position: latlng,
      map: map,
      title: 'Café Wilo'
    });

    const infowindow = new naver.maps.InfoWindow({
      content: `
        <div style="padding: 10px 15px; min-width: 150px; font-family: 'Inter', sans-serif; font-size: 13px; line-height: 1.5; color: #463930; border: none; border-radius: 4px; background-color: #faf8f5;">
          <h5 style="margin: 0 0 4px 0; font-family: 'Playfair Display', serif; font-weight: 600; font-size: 14px;">Café Wilo.</h5>
          <p style="margin: 0; font-size: 12px; color: #786454;">Mapo-gu, Seoul, Korea</p>
        </div>
      `,
      borderWidth: 0,
      backgroundColor: "transparent",
      anchorSize: new naver.maps.Size(10, 10),
      anchorSkew: true,
      anchorColor: "#faf8f5",
      boxShadow: "0 4px 15px rgba(70, 57, 48, 0.15)"
    });

    infowindow.open(map, marker);

    naver.maps.Event.addListener(marker, "click", function() {
      if (infowindow.getMap()) {
        infowindow.close();
      } else {
        infowindow.open(map, marker);
      }
    });
  }

  // ==========================================
  // 6. 카푸치노 3D 라떼아트 (로제타 나뭇잎) 입자 시뮬레이터
  // ==========================================
  const canvas = document.getElementById('latte-canvas');
  const cup3d = document.querySelector('.coffee-cup-3d');
  
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const particles = [];
    const particleCount = 400; // 흰색 우유 거품 입자 수
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    
    // 마우스 영향 반경 및 상태
    let mouse = { x: null, y: null, active: false, radius: 55 };

    // [함수] 나뭇잎(로제타) 라떼아트 형태로 고르게 분포된 입자 좌표를 수학적으로 생성
    const generateLeafPoint = () => {
      const randType = Math.random();
      let x = 0;
      let y = 0;

      if (randType < 0.18) {
        // A. 중앙의 굵은 잎사귀 줄기 좌표계 (x=0 근처 세로축 정렬)
        x = (Math.random() - 0.5) * 5;
        y = (Math.random() - 0.5) * 120 + 10;
      } else if (randType < 0.82) {
        // B. 줄기 양옆으로 뻗어나가는 잎맥 좌표계 (삼각함수로 곡선화)
        const row = Math.floor(Math.random() * 6); // 6개의 잎사귀 마디층
        const side = Math.random() > 0.5 ? 1 : -1; // 좌우 분기 선택
        const baseY = -60 + row * 26; // 줄기의 시작 Y축 위치
        
        const angle = -0.28 + (row * 0.05); // 잎맥 각도
        const length = 38 + (row * 7);    // 아래쪽 잎맥일수록 길어짐
        const t = Math.random();          // 마디를 따라 무작위 비율 배치
        
        x = side * t * length * Math.cos(angle);
        y = baseY - (t * length * Math.sin(angle) * 0.38) + (t * t * 8);
      } else {
        // C. 맨 꼭대기의 동그란 하트 모양 왕관 좌표계 (심장형 곡선 Cardioid 공식 응용)
        const angle = Math.random() * Math.PI * 2;
        const r = 16 * (1 - Math.sin(angle));
        x = r * Math.cos(angle);
        y = -85 + r * Math.sin(angle) * 0.75;
      }
      
      // 밀크폼 특유의 자연스러운 번짐을 위한 무작위 노이즈 추가
      x += (Math.random() - 0.5) * 6;
      y += (Math.random() - 0.5) * 6;

      return { x: x + centerX, y: y + centerY + 10 };
    };

    // [클래스] 각 우유 거품 방울(입자)의 물리 모델 정의
    class Particle {
      constructor() {
        const pt = generateLeafPoint();
        this.originX = pt.x; // 복원될 원래의 나뭇잎 모양 X 좌표
        this.originY = pt.y; // 복원될 원래의 나뭇잎 모양 Y 좌표
        this.x = pt.x;
        this.y = pt.y;
        this.size = Math.random() * 1.6 + 0.8; // 호주식 카푸치노 코코아 파우더 가루 크기
        
        // 실시간 속도 벡터
        this.vx = 0;
        this.vy = 0;
        this.alpha = Math.random() * 0.35 + 0.65; // 불투명도
        this.friction = 0.94; // 커피 액체의 마찰/저항 계수
        this.spring = 0.02 + Math.random() * 0.018; // 나뭇잎 모양으로 돌아가는 탄성 복원 계수
      }

      update() {
        // 1. 커피 액체 온도로 인한 대류 진동 (미세 브라운 운동 랜덤 노이즈)
        this.vx += (Math.random() - 0.5) * 0.1;
        this.vy += (Math.random() - 0.5) * 0.1;

        // 2. 흩어졌을 때 다시 원래 나뭇잎 형태로 돌아가게 당기는 스프링 힘 연산
        const dx = this.originX - this.x;
        const dy = this.originY - this.y;
        this.vx += dx * this.spring;
        this.vy += dy * this.spring;

        // 3. 마우스 척력 연산 (마우스 반경 안에 들어오면 튕겨 밀어냄)
        if (mouse.active && mouse.x !== null) {
          const mdx = this.x - mouse.x;
          const mdy = this.y - mouse.y;
          const dist = Math.sqrt(mdx * mdx + mdy * mdy);
          
          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius; // 가까울수록 강한 힘
            const angle = Math.atan2(mdy, mdx);
            this.vx += Math.cos(angle) * force * 5.0;
            this.vy += Math.sin(angle) * force * 5.0;
          }
        }

        // 마찰을 곱해 최종 위치 이동
        this.vx *= this.friction;
        this.vy *= this.friction;
        this.x += this.vx;
        this.y += this.vy;

        // 4. 나뭇잎 대칭점에서 많이 흩어질수록 거품이 커피에 희석되듯 흐릿하게 렌더링되게 알파 조절
        const distFromOrigin = Math.sqrt(dx*dx + dy*dy);
        this.alpha = Math.max(0.1, 1 - (distFromOrigin / 130));
      }

      draw() {
        // 밀크폼 수면 위에 뿌려진 호주식 코코아 초콜릿 파우더 입자 색상 (짙은 브라운)
        ctx.fillStyle = `rgba(82, 49, 35, ${this.alpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 입자 생성
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    // 컵 표면 마우스 트래킹 이벤트 바인딩
    const rectParent = canvas.parentElement;
    
    rectParent.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });

    rectParent.addEventListener('mouseleave', () => {
      mouse.active = false;
      mouse.x = null;
      mouse.y = null;
    });

    // 컵 바디 마우스 무브 반응형 3D 회전 제어
    if (cup3d) {
      cup3d.addEventListener('mousemove', (e) => {
        const rect = cup3d.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        // 컵 최대 15도 회전
        const rotateX = -(y / rect.height) * 15;
        const rotateY = (x / rect.width) * 15;
        
        cup3d.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });
      
      cup3d.addEventListener('mouseleave', () => {
        cup3d.style.transform = 'rotateX(0deg) rotateY(0deg)'; // 원래 각도로 복귀
      });
    }

    // [프레임 루프] 60fps 애니메이션 프레임 루프 실행
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 입자 물리 업데이트 및 캔버스 드로잉
      particles.forEach(p => {
        p.update();
        p.draw();
      });

      requestAnimationFrame(animate);
    };

    animate();
  }
});
