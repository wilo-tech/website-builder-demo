/**
 * WILOSOFT (와일로소프트) — Official Business Homepage Scripts
 * - 스티키 헤더 및 활성 섹션 표시
 * - 모바일 내비게이션 드로어 (접근성/ESC 닫기)
 * - 히어로 SPI PASS 미니 실전 문제 체험
 * - 포트폴리오 카테고리 필터 탭 (키보드 화살표 이동 포함)
 * - 네이티브 <dialog> 실시간 데모 미리보기 (PC / 태블릿 / 모바일 전환)
 * - 네이티브 <dialog> 운영 서비스 제작 포인트 상세 모달
 * - 이메일 복사 및 Google Apps Script 문의 접수 (시트 저장 + 메일 알림 / mailto·복사 폴백)
 * - 점진적 스크롤 리빌 애니메이션 (prefers-reduced-motion 준수)
 */

(() => {
  'use strict';

  const CONTACT_EMAIL = 'kimsh3784@gmail.com';

  // Google Apps Script 웹 앱 배포 URL (gas/README.md 참고 후 /exec URL 입력)
  // 비어 있으면(''): 기본 메일 앱(mailto:) 열기 방식으로 자동 폴백됩니다.
  const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxlqJxUIoCixeu6fJVpbbsGIPzfFRnkj69F8VJ9NjwQLz75bLp5TD2dNWFysnUW6AJPZw/exec';
  const GAS_URL_PATTERN = /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/;
  const GAS_REQUEST_TIMEOUT_MS = 15000;

  // 안전한 로컬 데모 경로 화이트리스트
  const ALLOWED_PREVIEW_PATHS = new Set([
    'cafe/index.html',
    'dental/index.html',
    'portfolio/index.html',
    'shop/index.html',
  ]);

  // 실제 운영 서비스 상세 데이터 (안전한 DOM API 렌더링용)
  const LIVE_PROJECT_DETAILS = {
    spipass: {
      title: 'SPI PASS — 일본 취업 인적성 CBT',
      url: 'https://www.j-testperp.com',
      inquiryType: '웹앱 · CBT 플랫폼',
      referenceText: '[참고 서비스: SPI PASS (j-testperp.com)]\n비슷한 형태의 다국어/CBT/결제 연동 웹앱 제작을 문의드립니다.\n\n',
      lead: '일본 기업 채용·이직 전형에서 활용되는 SPI3, 타마테바코(GAB/CAB), TG-WEB 적성검사를 실제 온라인 시험 화면과 같은 조건에서 연습할 수 있도록 직접 기획·개발·운영 중인 풀스택 웹앱입니다.',
      kpis: [
        { value: '2,012문항', label: '실전 문제 DB' },
        { value: '29단원', label: '단원별 연습' },
        { value: '3개국어', label: '전 문항 해설' },
      ],
      features: [
        '응시자 정답 여부에 따라 문항 난이도가 실시간 조절되는 IRT 적응형 테스트 센터 시뮬레이션',
        '1문제 약 40초 페이스 제한 타이머와 즉시 해설·유형별 취약점 진단 기능',
        '회원가입 없이 바로 체험 가능한 20문항 무료 모의고사 및 단원별 맛보기 연습',
        '다국어(한·일·영) 학습 인터페이스와 전 문항 3개국어 풀이 데이터 구조화',
        '회원가입·로그인 인증 및 자동 갱신 없는 30일 패스 단건 결제 연동',
        'PC·태블릿·모바일 반응형 UI 및 검색엔진(SEO) 최적화 적용',
      ],
      tags: ['CBT 시뮬레이터', 'IRT 알고리즘', '다국어 지원', '로그인/인증', '단건 결제 연동', '반응형 웹앱'],
    },
    gongsicbt: {
      title: '공시CBT — 기출 아카이브 & 실전 CBT',
      url: 'https://www.gongsicbt.kr',
      inquiryType: '웹앱 · CBT 플랫폼',
      referenceText: '[참고 서비스: 공시CBT (gongsicbt.kr)]\n비슷한 형태의 대용량 기출/자료 아카이브 또는 CBT 웹앱 제작을 문의드립니다.\n\n',
      lead: '대한민국 지방직 9급 공무원 수험생을 위해 공식 기출문제 원문 PDF·최종정답표 아카이브와 실전 타이머·OMR 온라인 모의시험 기능을 통합 제공하며 직접 운영 중인 수험 플랫폼입니다.',
      kpis: [
        { value: '3,120문항', label: '기출 문항 DB' },
        { value: '39과목', label: '27개 직렬 대응' },
        { value: '2022~2025', label: '연도별 아카이브' },
      ],
      features: [
        '연도·직군·직렬·과목·키워드 조합으로 원하는 시험지를 빠르게 찾는 다중 필터 검색 DB',
        '공식 기출문제지 원문 PDF 및 최종정답표 과목별 열람·무료 다운로드 아카이브',
        '실제 시험과 유사한 카운트다운 타이머, 좌우 분할 OMR 답안지 마킹, 자동 제출 및 즉시 채점',
        '풀이 중 문항별 힌트 보기, 채점 후 오답 필터링 및 핵심 개념 해설 카드 복습 지원',
        '대용량 기출 데이터 정제·적재 파이프라인 자동화 및 모바일 학습 화면 최적화',
      ],
      tags: ['대용량 DB', '다중 필터 검색', 'PDF 아카이브', 'OMR CBT', '자동 채점', '데이터 자동화'],
    },
  };

  /* ---------- Toast Helper ---------- */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2800);
  }

  /* ---------- Clipboard Helper (HTTPS & Fallback) ---------- */
  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  /* ---------- 1. Sticky Header & Scroll Spy ---------- */
  const header = document.getElementById('site-header');
  const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-link'));

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 18);
  }

  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const targetHref = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === targetHref);
          });
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );
    observedSections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ---------- 2. Mobile Menu Drawer ---------- */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconMenu = menuToggle?.querySelector('.icon-menu');
  const iconClose = menuToggle?.querySelector('.icon-close');

  function setMobileMenuOpen(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    if (iconMenu) iconMenu.hidden = open;
    if (iconClose) iconClose.hidden = !open;

    if (open) {
      mobileMenu.hidden = false;
      window.requestAnimationFrame(() => mobileMenu.classList.add('is-open'));
    } else {
      mobileMenu.classList.remove('is-open');
      window.setTimeout(() => {
        if (!mobileMenu.classList.contains('is-open')) {
          mobileMenu.hidden = true;
        }
      }, 240);
    }
  }

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMobileMenuOpen(!isOpen);
  });

  mobileMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMobileMenuOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') {
      setMobileMenuOpen(false);
      menuToggle.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (menuToggle?.getAttribute('aria-expanded') !== 'true') return;
    const target = e.target;
    if (target instanceof Node && !mobileMenu?.contains(target) && !menuToggle.contains(target)) {
      setMobileMenuOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 860 && menuToggle?.getAttribute('aria-expanded') === 'true') {
      setMobileMenuOpen(false);
    }
  });

  /* ---------- 3. Interactive Hero SPI PASS Sample Quiz ---------- */
  const quizButtons = Array.from(document.querySelectorAll('[data-quiz-opt]'));
  const quizFeedback = document.getElementById('hero-quiz-feedback');

  quizButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      quizButtons.forEach((b) => b.classList.remove('is-correct', 'is-wrong'));
      const isCorrect = btn.dataset.correct === 'true';

      if (isCorrect) {
        btn.classList.add('is-correct');
        if (quizFeedback) {
          quizFeedback.className = 'mini-quiz-feedback is-ok';
          quizFeedback.textContent = '정답! 정가 2,600円 × 0.9 = 2,340円 → 이익 340円';
        }
      } else {
        btn.classList.add('is-wrong');
        const correctBtn = quizButtons.find((b) => b.dataset.correct === 'true');
        correctBtn?.classList.add('is-correct');
        if (quizFeedback) {
          quizFeedback.className = 'mini-quiz-feedback is-err';
          quizFeedback.textContent = '오답! 정답은 B (340円). 2,000 × 1.3 × 0.9 − 2,000 = 340円';
        }
      }
    });
  });

  /* ---------- 4. Portfolio Category Filter Tabs ---------- */
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab[data-filter]'));
  const portfolioCards = Array.from(document.querySelectorAll('#portfolio-grid .p-card'));

  function applyFilter(filterKey) {
    filterTabs.forEach((tab) => {
      const selected = tab.dataset.filter === filterKey;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    portfolioCards.forEach((card) => {
      const show = filterKey === 'all' || card.dataset.category === filterKey;
      card.classList.toggle('is-hidden', !show);
      if (show) {
        card.classList.add('is-shown');
      }
    });
  }

  filterTabs.forEach((tab, idx) => {
    tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;

    tab.addEventListener('click', () => {
      applyFilter(tab.dataset.filter || 'all');
    });

    tab.addEventListener('keydown', (e) => {
      let nextIdx = idx;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % filterTabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + filterTabs.length) % filterTabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = filterTabs.length - 1;
      else return;

      e.preventDefault();
      const targetTab = filterTabs[nextIdx];
      targetTab.focus();
      applyFilter(targetTab.dataset.filter || 'all');
    });
  });

  /* ---------- 5. Native <dialog> Backdrop Dismiss Fallback ---------- */
  function attachBackdropClose(dialog, onClose) {
    if (!dialog) return;
    dialog.addEventListener('click', (e) => {
      if (e.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const outside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      if (outside) {
        dialog.close();
      }
    });
    if (typeof onClose === 'function') {
      dialog.addEventListener('close', onClose);
    }
  }

  /* ---------- 6. Demo Live Preview Modal ---------- */
  const previewDialog = document.getElementById('preview-dialog');
  const previewTitle = document.getElementById('preview-dialog-title');
  const previewIframe = document.getElementById('preview-iframe');
  const previewExtLink = document.getElementById('preview-external-link');
  const previewCloseBtn = document.getElementById('preview-close-btn');
  const vpButtons = Array.from(document.querySelectorAll('.vp-btn[data-vp]'));

  function setViewportMode(mode) {
    if (!previewIframe) return;
    previewIframe.classList.remove('is-tablet', 'is-mobile');
    if (mode === 'tablet') previewIframe.classList.add('is-tablet');
    if (mode === 'mobile') previewIframe.classList.add('is-mobile');

    vpButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.vp === mode));
    });
  }

  vpButtons.forEach((btn) => {
    btn.addEventListener('click', () => setViewportMode(btn.dataset.vp || 'desktop'));
  });

  function openPreviewModal(src, title) {
    if (!previewDialog || !previewIframe || !ALLOWED_PREVIEW_PATHS.has(src)) return;

    if (previewTitle) previewTitle.textContent = title || '데모 미리보기';
    previewIframe.src = src;
    if (previewExtLink) previewExtLink.href = src;

    setViewportMode('desktop');
    previewDialog.showModal();
  }

  document.querySelectorAll('[data-preview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openPreviewModal(
        btn.dataset.preview || '',
        btn.dataset.previewTitle || ''
      );
    });
  });

  previewCloseBtn?.addEventListener('click', () => previewDialog?.close());

  attachBackdropClose(previewDialog, () => {
    // 모달이 닫히면 iframe을 비워 백그라운드 캔버스/타이머 리소스를 절약
    if (previewIframe) previewIframe.src = 'about:blank';
  });

  /* ---------- 7. Live Service Detail Modal ---------- */
  const detailDialog = document.getElementById('detail-dialog');
  const detailTitle = document.getElementById('detail-dialog-title');
  const detailLead = document.getElementById('detail-lead');
  const detailKpis = document.getElementById('detail-kpis');
  const detailList = document.getElementById('detail-list');
  const detailTags = document.getElementById('detail-tags');
  const detailSiteLink = document.getElementById('detail-site-link');
  const detailInquireBtn = document.getElementById('detail-inquire-btn');
  const detailCloseBtn = document.getElementById('detail-close-btn');

  let activeDetailKey = '';

  function openDetailModal(key) {
    const data = LIVE_PROJECT_DETAILS[key];
    if (!data || !detailDialog) return;
    activeDetailKey = key;

    if (detailTitle) detailTitle.textContent = data.title;
    if (detailLead) detailLead.textContent = data.lead;
    if (detailSiteLink) detailSiteLink.href = data.url;

    if (detailKpis) {
      detailKpis.replaceChildren();
      data.kpis.forEach((item) => {
        const box = document.createElement('div');
        box.className = 'detail-kpi';
        const strong = document.createElement('strong');
        strong.textContent = item.value;
        const span = document.createElement('span');
        span.textContent = item.label;
        box.append(strong, span);
        detailKpis.appendChild(box);
      });
    }

    if (detailList) {
      detailList.replaceChildren();
      data.features.forEach((feat) => {
        const li = document.createElement('li');
        li.textContent = feat;
        detailList.appendChild(li);
      });
    }

    if (detailTags) {
      detailTags.replaceChildren();
      data.tags.forEach((tag) => {
        const span = document.createElement('span');
        span.className = 'chip chip--blue';
        span.textContent = tag;
        detailTags.appendChild(span);
      });
    }

    detailDialog.showModal();
  }

  document.querySelectorAll('[data-detail]').forEach((btn) => {
    btn.addEventListener('click', () => openDetailModal(btn.dataset.detail || ''));
  });

  detailCloseBtn?.addEventListener('click', () => detailDialog?.close());
  attachBackdropClose(detailDialog);

  detailInquireBtn?.addEventListener('click', () => {
    const data = LIVE_PROJECT_DETAILS[activeDetailKey];
    detailDialog?.close();
    showInquiryForm();

    if (data) {
      const radio = document.querySelector(`input[name="type"][value="${CSS.escape(data.inquiryType)}"]`);
      if (radio instanceof HTMLInputElement) radio.checked = true;

      const msgEl = document.getElementById('inq-message');
      if (msgEl instanceof HTMLTextAreaElement && !msgEl.value.trim()) {
        msgEl.value = data.referenceText;
      }
    }

    const contactSec = document.getElementById('contact');
    contactSec?.scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => {
      document.getElementById('inq-name')?.focus({ preventScroll: true });
    }, 450);
  });

  /* ---------- 8. Copy Email & Google Apps Script Inquiry Form ---------- */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  copyEmailBtn?.addEventListener('click', async () => {
    const ok = await copyToClipboard(CONTACT_EMAIL);
    showToast(ok ? `이메일 주소(${CONTACT_EMAIL})가 복사되었습니다.` : `복사에 실패했습니다. 직접 입력해 주세요: ${CONTACT_EMAIL}`);
  });

  const inquiryCardHead = document.getElementById('inquiry-card-head');
  const inquiryForm = document.getElementById('inquiry-form');
  const inquirySubmitBtn = document.getElementById('inquiry-submit-btn');
  const inquirySubmitLabel = inquirySubmitBtn?.querySelector('.btn-label');
  const inquiryMailtoBtn = document.getElementById('inquiry-mailto-btn');
  const inquirySuccess = document.getElementById('inquiry-success');
  const inquirySuccessTitle = document.getElementById('inquiry-success-title');
  const inquirySuccessId = document.getElementById('inquiry-success-id');
  const inquirySuccessType = document.getElementById('inquiry-success-type');
  const inquirySuccessContact = document.getElementById('inquiry-success-contact');
  const inquiryResetBtn = document.getElementById('inquiry-reset-btn');
  const formError = document.getElementById('form-error');
  const copyInquiryBtn = document.getElementById('copy-inquiry-btn');

  let formLoadedAt = Date.now();
  let isSubmittingInquiry = false;

  function isGasConfigured() {
    return GAS_URL_PATTERN.test(GAS_WEB_APP_URL.trim());
  }

  function clearValidationErrors() {
    if (formError) formError.textContent = '';
    inquiryForm?.querySelectorAll('[aria-invalid="true"]').forEach((el) => {
      el.removeAttribute('aria-invalid');
    });
  }

  function showValidationError(message, focusEl) {
    clearValidationErrors();
    if (formError) formError.textContent = message;
    if (focusEl instanceof HTMLElement) {
      focusEl.setAttribute('aria-invalid', 'true');
      focusEl.focus();
    }
  }

  function setSubmittingState(submitting) {
    isSubmittingInquiry = submitting;
    if (inquirySubmitBtn instanceof HTMLButtonElement) {
      inquirySubmitBtn.disabled = submitting;
      inquirySubmitBtn.classList.toggle('is-loading', submitting);
      inquirySubmitBtn.setAttribute('aria-busy', String(submitting));
    }
    if (inquirySubmitLabel) {
      inquirySubmitLabel.textContent = submitting ? '접수 중...' : '문의 바로 보내기';
    }
    if (copyInquiryBtn instanceof HTMLButtonElement) {
      copyInquiryBtn.disabled = submitting;
    }
  }

  function showInquiryForm({ resetFields = false, focusName = false } = {}) {
    if (resetFields && inquiryForm instanceof HTMLFormElement) {
      inquiryForm.reset();
      formLoadedAt = Date.now();
    }
    clearValidationErrors();
    if (inquirySuccess) inquirySuccess.hidden = true;
    if (inquiryCardHead) inquiryCardHead.hidden = false;
    if (inquiryForm) inquiryForm.hidden = false;

    if (focusName) {
      document.getElementById('inq-name')?.focus();
    }
  }

  function showInquirySuccess({ inquiryId, type, contact }) {
    if (inquirySuccessId) inquirySuccessId.textContent = inquiryId || '접수 완료';
    if (inquirySuccessType) inquirySuccessType.textContent = type || '-';
    if (inquirySuccessContact) inquirySuccessContact.textContent = contact || '-';

    if (inquiryForm instanceof HTMLFormElement) {
      inquiryForm.reset();
      inquiryForm.hidden = true;
    }
    if (inquiryCardHead) inquiryCardHead.hidden = true;
    if (inquirySuccess) inquirySuccess.hidden = false;
    formLoadedAt = Date.now();

    inquirySuccessTitle?.focus({ preventScroll: true });
  }

  function collectInquiryData() {
    const nameEl = document.getElementById('inq-name');
    const contactEl = document.getElementById('inq-contact');
    const budgetEl = document.getElementById('inq-budget');
    const msgEl = document.getElementById('inq-message');
    const websiteEl = document.getElementById('inq-website');
    const typeEl = document.querySelector('input[name="type"]:checked');

    const name = nameEl instanceof HTMLInputElement ? nameEl.value.trim() : '';
    const contact = contactEl instanceof HTMLInputElement ? contactEl.value.trim() : '';
    const budget = budgetEl instanceof HTMLInputElement ? budgetEl.value.trim() : '';
    const message = msgEl instanceof HTMLTextAreaElement ? msgEl.value.trim() : '';
    const website = websiteEl instanceof HTMLInputElement ? websiteEl.value.trim() : '';
    const type = typeEl instanceof HTMLInputElement ? typeEl.value : '반응형 홈페이지';

    if (!name) {
      return { error: '성함 또는 업체명을 입력해 주세요.', focusEl: nameEl };
    }
    if (!contact) {
      return { error: '회신 받으실 이메일 또는 연락처를 입력해 주세요.', focusEl: contactEl };
    }
    if (!message) {
      return { error: '간단한 문의 내용을 입력해 주세요.', focusEl: msgEl };
    }

    const subject = `[와일로소프트 문의] ${type} - ${name}`;
    const body = [
      '안녕하세요, 와일로소프트(WILOSOFT) 제작 문의드립니다.',
      '',
      `■ 성함 / 업체명: ${name}`,
      `■ 회신 연락처: ${contact}`,
      `■ 프로젝트 유형: ${type}`,
      `■ 희망 일정 / 예산: ${budget || '상담 후 결정'}`,
      '',
      '■ 문의 내용:',
      message,
    ].join('\n');

    return { name, contact, type, budget, message, website, subject, body };
  }

  function openMailtoUrl(subject, body) {
    const params = [];
    if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
    if (body) params.push(`body=${encodeURIComponent(body)}`);
    const query = params.length > 0 ? `?${params.join('&')}` : '';
    window.location.href = `mailto:${CONTACT_EMAIL}${query}`;
  }

  async function submitInquiryToGas(payload) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), GAS_REQUEST_TIMEOUT_MS);

    try {
      // Google Apps Script는 OPTIONS 프리플라이트를 지원하지 않으므로
      // text/plain + redirect: 'follow' 조합으로 CORS 차단 없이 JSON 응답을 수신
      const response = await fetch(GAS_WEB_APP_URL.trim(), {
        method: 'POST',
        redirect: 'follow',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const rawText = await response.text();
      let data = null;
      try {
        data = JSON.parse(rawText);
      } catch (_parseErr) {
        throw new Error('서버 응답을 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.');
      }

      if (!response.ok || !data || data.ok !== true) {
        throw new Error(data?.error || '문의 접수에 실패했습니다. 잠시 후 다시 시도해 주세요.');
      }

      return data;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new Error('응답 시간이 초과되었습니다. 잠시 후 다시 시도하거나 [문의 내용 복사]를 이용해 주세요.');
      }
      throw err;
    } finally {
      window.clearTimeout(timer);
    }
  }

  inquiryForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmittingInquiry) return;

    const result = collectInquiryData();
    if (result.error) {
      showValidationError(result.error, result.focusEl);
      return;
    }

    clearValidationErrors();

    // GAS 웹 앱 URL이 아직 연결되지 않은 경우 안전하게 mailto 폴백
    if (!isGasConfigured()) {
      openMailtoUrl(result.subject, result.body);
      showToast('기본 메일 앱을 엽니다. 열리지 않으면 [문의 내용 복사]를 이용해 주세요.');
      return;
    }

    setSubmittingState(true);
    try {
      const responseData = await submitInquiryToGas({
        name: result.name,
        contact: result.contact,
        type: result.type,
        budget: result.budget,
        message: result.message,
        website: result.website,
        elapsedMs: Date.now() - formLoadedAt,
        sourceUrl: window.location.href,
      });

      showInquirySuccess({
        inquiryId: responseData.inquiryId,
        type: result.type,
        contact: result.contact,
      });
      showToast('문의가 정상적으로 접수되었습니다. 확인 후 빠르게 회신드리겠습니다!');
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : '네트워크 오류로 전송하지 못했습니다. [문의 내용 복사] 또는 메일 앱을 이용해 주세요.';
      if (formError) {
        formError.textContent = `${message} (입력하신 내용은 그대로 유지됩니다.)`;
      }
      showToast('전송 중 문제가 발생했습니다. 아래 안내를 확인해 주세요.');
    } finally {
      setSubmittingState(false);
    }
  });

  inquiryMailtoBtn?.addEventListener('click', () => {
    const result = collectInquiryData();
    if (result.error) {
      openMailtoUrl('[와일로소프트 문의] 제작 상담 요청', '');
    } else {
      openMailtoUrl(result.subject, result.body);
    }
    showToast('기본 메일 앱을 엽니다.');
  });

  copyInquiryBtn?.addEventListener('click', async () => {
    const result = collectInquiryData();
    if (result.error) {
      showValidationError(result.error, result.focusEl);
      return;
    }

    clearValidationErrors();
    const formatted = `받는 사람: ${CONTACT_EMAIL}\n제목: ${result.subject}\n\n${result.body}`;
    const ok = await copyToClipboard(formatted);
    showToast(ok ? `문의 내용이 복사되었습니다. ${CONTACT_EMAIL}로 붙여넣어 보내주세요!` : '복사에 실패했습니다. 메일 앱으로 열기를 이용해 주세요.');
  });

  inquiryResetBtn?.addEventListener('click', () => {
    showInquiryForm({ resetFields: true, focusName: true });
  });

  // 입력 시 해당 필드 및 전체 에러 문구 즉시 정리
  inquiryForm?.addEventListener('input', (e) => {
    if (e.target instanceof HTMLElement && e.target.getAttribute('aria-invalid') === 'true') {
      e.target.removeAttribute('aria-invalid');
    }
    if (formError && formError.textContent) {
      formError.textContent = '';
    }
  });

  /* ---------- 9. Progressive Scroll Reveal ---------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealEls.length > 0) {
    document.documentElement.classList.add('js-reveal');
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-shown');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }
})();
