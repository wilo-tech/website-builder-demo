/**
 * WILOSOFT (와일로소프트) — 재사용 가능한 홈페이지 견적/문의 웹훅 (Google Apps Script)
 *
 * 기능:
 * - 정적 홈페이지(HTML/JS)에서 fetch(POST, Content-Type: text/plain)로 전송된 문의 수신
 * - Google Sheets('문의내역' 시트) 자동 생성 · 헤더 서식 적용 · 행 저장 (수식 인젝션 방지)
 * - Gmail(MailApp) HTML/텍스트 알림 메일 발송 (이메일 입력 시 Reply-To 자동 연결)
 * - 허니팟(website) · 초고속 봇 차단 · 1분당 요청 수 제한(CacheService) · 동시성 락(LockService)
 * - 선택 기능: 고객 자동 접수 확인 메일(ENABLE_AUTO_REPLY)
 *
 * 참고:
 * - 공개 Git 저장소에 보관하는 파일이므로 민감한 키/비밀번호를 직접 넣지 마세요.
 *   (추후 웹훅 URL·시크릿 추가 시 Apps Script의 Script Properties 사용 권장)
 */

const CONFIG = {
  // 알림을 받을 본인 이메일 주소 (쉼표로 여러 명 지정 가능)
  RECIPIENT_EMAIL: 'kimsh3784@gmail.com',

  // 발신자 표시명 및 메일 제목 접두사
  BRAND_NAME: '와일로소프트 (WILOSOFT)',

  // 문의가 저장될 시트 탭 이름 (없으면 자동 생성)
  SHEET_NAME: '문의내역',

  // 단독(Standalone) 스크립트로 만들 경우에만 스프레드시트 ID 입력
  // 스프레드시트 > 확장 프로그램 > Apps Script로 만들었다면 빈 문자열('') 유지
  SPREADSHEET_ID: '',

  // 표시 시간대
  TIMEZONE: 'Asia/Seoul',

  // 선택 기능: 고객이 연락처에 이메일을 적었을 때 자동 접수 확인 메일 발송 여부
  // (Gmail 무료 계정 일일 발송 한도 100통을 함께 사용하므로 필요 시 true로 변경)
  ENABLE_AUTO_REPLY: false,

  // 스팸 방지 설정
  MIN_SUBMIT_MS: 800,
  RATE_LIMIT_WINDOW_SEC: 60,
  RATE_LIMIT_MAX: 15,

  // 필드별 최대 글자 수
  MAX_LENGTHS: {
    name: 100,
    contact: 150,
    type: 80,
    budget: 150,
    message: 5000,
    sourceUrl: 500,
  },
};

const SHEET_HEADERS = [
  '접수번호',
  '접수일시 (KST)',
  '처리상태',
  '성함 / 업체명',
  '회신 연락처',
  '프로젝트 유형',
  '희망 일정 / 예산',
  '문의 내용',
  '유입 페이지',
  '메일발송',
];

const SHEET_COLUMN_WIDTHS = [175, 165, 95, 150, 210, 150, 180, 380, 240, 110];
const STATUS_OPTIONS = ['신규', '확인중', '회신완료', '보류'];
const EMAIL_REGEX = /^[^\s@<>,"'\\]+@[^\s@<>,"'\\]+\.[^\s@<>,"'\\]{2,}$/;

/**
 * 배포 상태 확인용 GET 엔드포인트
 * 배포된 /exec URL을 브라우저로 열었을 때 JSON이 보이면 정상 배포된 상태입니다.
 */
function doGet() {
  return createJsonResponse({
    ok: true,
    service: CONFIG.BRAND_NAME,
    sheet: CONFIG.SHEET_NAME,
    timestamp: Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss'),
  });
}

/**
 * 홈페이지 문의 폼 POST 수신 엔드포인트
 */
function doPost(e) {
  try {
    const payload = parsePayload(e);
    if (!payload) {
      return createJsonResponse({
        ok: false,
        error: '요청 데이터 형식이 올바르지 않습니다.',
      });
    }

    // 1) 허니팟 필드 검사 (사람에게는 보이지 않는 숨김 필드에 값이 있으면 봇으로 간주)
    if (normalizeString(payload.website, 100) !== '') {
      return createJsonResponse({
        ok: true,
        inquiryId: 'INQ-ACCEPTED',
        message: '접수되었습니다.',
      });
    }

    // 2) 비정상 초고속 제출 검사
    if (
      typeof payload.elapsedMs === 'number' &&
      isFinite(payload.elapsedMs) &&
      payload.elapsedMs >= 0 &&
      payload.elapsedMs < CONFIG.MIN_SUBMIT_MS
    ) {
      return createJsonResponse({
        ok: false,
        error: '잠시 후 다시 시도해 주세요.',
      });
    }

    // 3) 입력값 정규화 및 필수값 검증
    const inquiry = {
      name: normalizeSingleLine(payload.name, CONFIG.MAX_LENGTHS.name),
      contact: normalizeSingleLine(payload.contact, CONFIG.MAX_LENGTHS.contact),
      type: normalizeSingleLine(payload.type, CONFIG.MAX_LENGTHS.type) || '일반 문의',
      budget: normalizeSingleLine(payload.budget, CONFIG.MAX_LENGTHS.budget) || '상담 후 결정',
      message: normalizeString(payload.message, CONFIG.MAX_LENGTHS.message),
      sourceUrl: sanitizeHttpUrl(normalizeSingleLine(payload.sourceUrl, CONFIG.MAX_LENGTHS.sourceUrl)),
    };

    if (!inquiry.name || !inquiry.contact || !inquiry.message) {
      return createJsonResponse({
        ok: false,
        error: '성함/업체명, 회신 연락처, 문의 내용은 필수 입력 항목입니다.',
      });
    }

    // 4) 분당 요청 수 제한 (Gmail 일일 한도 보호)
    if (isRateLimited()) {
      return createJsonResponse({
        ok: false,
        error: '문의 요청이 일시적으로 많습니다. 1분 후 다시 시도해 주세요.',
      });
    }

    // 5) 접수 처리 (시트 저장 + 메일 알림)
    const result = processInquiry(inquiry);
    return createJsonResponse({
      ok: true,
      inquiryId: result.inquiryId,
      receivedAt: result.receivedAt,
      mailSent: result.mailSent,
      message: '문의가 정상적으로 접수되었습니다.',
    });
  } catch (err) {
    console.error('[doPost Error]', err);
    return createJsonResponse({
      ok: false,
      error: '서버 처리 중 오류가 발생했습니다. 이메일로 직접 문의해 주세요.',
    });
  }
}

/**
 * 핵심 처리: 스프레드시트 저장 후 Gmail 알림 발송
 * (메일 한도 초과 등으로 메일이 실패해도 시트 기록은 안전하게 보존)
 */
function processInquiry(inquiry) {
  const now = new Date();
  const receivedAt = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
  const inquiryId = generateInquiryId(now);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  let spreadsheet;
  let sheet;
  let appendedRow;

  try {
    spreadsheet = getTargetSpreadsheet();
    sheet = getOrCreateInquirySheet(spreadsheet);

    const rowValues = [
      inquiryId,
      receivedAt,
      '신규',
      sanitizeForSheet(inquiry.name),
      sanitizeForSheet(inquiry.contact),
      sanitizeForSheet(inquiry.type),
      sanitizeForSheet(inquiry.budget),
      sanitizeForSheet(inquiry.message),
      sanitizeForSheet(inquiry.sourceUrl),
      '대기',
    ];

    appendedRow = sheet.getLastRow() + 1;
    sheet.getRange(appendedRow, 1, 1, rowValues.length).setValues([rowValues]);

    // 행 가독성 및 상태 드롭다운 적용
    const rowRange = sheet.getRange(appendedRow, 1, 1, rowValues.length);
    rowRange.setVerticalAlignment('top');
    sheet.getRange(appendedRow, 8).setWrap(true);

    const statusRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(STATUS_OPTIONS, true)
      .setAllowInvalid(false)
      .build();
    sheet.getRange(appendedRow, 3).setDataValidation(statusRule);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  let mailSent = false;
  let mailStatusText = '발송완료';

  try {
    sendAdminNotification(inquiry, {
      inquiryId,
      receivedAt,
      sheetUrl: spreadsheet.getUrl(),
    });
    mailSent = true;

    if (CONFIG.ENABLE_AUTO_REPLY && isValidEmail(inquiry.contact)) {
      try {
        sendAutoReply(inquiry, { inquiryId, receivedAt });
      } catch (replyErr) {
        console.warn('[AutoReply Warning]', replyErr);
      }
    }
  } catch (mailErr) {
    console.error('[MailApp Error]', mailErr);
    mailStatusText = '실패: ' + String(mailErr.message || mailErr).slice(0, 60);
  }

  // 메일 발송 상태 업데이트
  try {
    sheet.getRange(appendedRow, 10).setValue(sanitizeForSheet(mailStatusText));
  } catch (updateErr) {
    console.warn('[Status Update Warning]', updateErr);
  }

  return { inquiryId, receivedAt, mailSent };
}

/**
 * 관리자 알림 이메일 발송 (HTML + 일반 텍스트)
 */
function sendAdminNotification(inquiry, meta) {
  const subject = `[${CONFIG.BRAND_NAME} 문의] ${inquiry.type} - ${inquiry.name} (${meta.inquiryId})`;

  const plainBody = [
    `새 홈페이지 견적/제작 문의가 접수되었습니다.`,
    ``,
    `■ 접수번호: ${meta.inquiryId}`,
    `■ 접수일시: ${meta.receivedAt} (KST)`,
    `■ 성함 / 업체명: ${inquiry.name}`,
    `■ 회신 연락처: ${inquiry.contact}`,
    `■ 프로젝트 유형: ${inquiry.type}`,
    `■ 희망 일정 / 예산: ${inquiry.budget}`,
    inquiry.sourceUrl ? `■ 유입 페이지: ${inquiry.sourceUrl}` : null,
    ``,
    `■ 문의 내용:`,
    inquiry.message,
    ``,
    `---`,
    `구글 시트에서 전체 내역 보기: ${meta.sheetUrl}`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  const safeSheetUrl = escapeHtml(meta.sheetUrl);
  const safeSourceRow = inquiry.sourceUrl
    ? `<tr>
         <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:700;width:140px;background:#f8fafc;">유입 페이지</td>
         <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;word-break:break-all;">
           <a href="${escapeHtml(inquiry.sourceUrl)}" style="color:#2563eb;text-decoration:none;">${escapeHtml(inquiry.sourceUrl)}</a>
         </td>
       </tr>`
    : '';

  const htmlBody = `
    <div style="font-family:'Apple SD Gothic Neo','Malgun Gothic',-apple-system,sans-serif;max-width:620px;margin:0 auto;background:#f3f7fc;padding:24px;">
      <div style="background:#0c1b33;color:#ffffff;padding:22px 24px;border-radius:14px 14px 0 0;">
        <div style="font-size:12px;letter-spacing:0.06em;color:#2dd4bf;font-weight:700;text-transform:uppercase;">New Website Inquiry</div>
        <h2 style="margin:6px 0 0;font-size:20px;line-height:1.35;">${escapeHtml(CONFIG.BRAND_NAME)} 새 문의 접수</h2>
        <div style="margin-top:8px;font-size:12px;color:#cbd5e1;">접수번호: <strong>${escapeHtml(meta.inquiryId)}</strong> · ${escapeHtml(meta.receivedAt)} KST</div>
      </div>

      <div style="background:#ffffff;padding:24px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 14px 14px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;border:1px solid #e2e8f0;">
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:700;width:140px;background:#f8fafc;">성함 / 업체명</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-weight:600;">${escapeHtml(inquiry.name)}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:700;background:#f8fafc;">회신 연락처</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;">${escapeHtml(inquiry.contact)}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:700;background:#f8fafc;">프로젝트 유형</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#1d4ed8;font-weight:700;">${escapeHtml(inquiry.type)}</td>
          </tr>
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-weight:700;background:#f8fafc;">희망 일정 / 예산</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;">${escapeHtml(inquiry.budget)}</td>
          </tr>
          ${safeSourceRow}
        </table>

        <div style="margin-top:18px;">
          <div style="font-size:13px;font-weight:700;color:#334155;margin-bottom:8px;">문의 내용</div>
          <div style="padding:16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:14px;line-height:1.7;color:#0f172a;white-space:normal;word-break:break-word;">
            ${escapeHtml(inquiry.message).replace(/\r\n|\r|\n/g, '<br>')}
          </div>
        </div>

        <div style="margin-top:22px;text-align:center;">
          <a href="${safeSheetUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;padding:11px 22px;border-radius:10px;">
            Google Sheets에서 문의내역 보기 ↗
          </a>
        </div>
      </div>
    </div>
  `;

  const options = {
    to: CONFIG.RECIPIENT_EMAIL,
    subject: stripHeaderNewlines(subject),
    body: plainBody,
    htmlBody,
    name: stripHeaderNewlines(CONFIG.BRAND_NAME),
  };

  // 고객이 회신 연락처로 이메일을 입력한 경우, 메일 앱에서 '답장' 시 바로 고객에게 회신
  if (isValidEmail(inquiry.contact)) {
    options.replyTo = stripHeaderNewlines(inquiry.contact);
  }

  MailApp.sendEmail(options);
}

/**
 * (선택) 고객 자동 접수 확인 메일
 */
function sendAutoReply(inquiry, meta) {
  const subject = `[${CONFIG.BRAND_NAME}] 문의가 정상적으로 접수되었습니다 (${meta.inquiryId})`;
  const body = [
    `${inquiry.name}님, 안녕하세요.`,
    `${CONFIG.BRAND_NAME}에 문의해 주셔서 감사합니다.`,
    ``,
    `접수번호: ${meta.inquiryId}`,
    `접수일시: ${meta.receivedAt} (KST)`,
    `프로젝트 유형: ${inquiry.type}`,
    ``,
    `남겨주신 내용을 확인한 뒤 영업일 기준 24시간 이내에 회신드리겠습니다.`,
    `추가로 전달하실 자료가 있으시면 본 메일로 답장해 주세요.`,
    ``,
    `감사합니다.`,
    `${CONFIG.BRAND_NAME} 드림`,
  ].join('\n');

  MailApp.sendEmail({
    to: stripHeaderNewlines(inquiry.contact),
    subject: stripHeaderNewlines(subject),
    body,
    name: stripHeaderNewlines(CONFIG.BRAND_NAME),
    replyTo: CONFIG.RECIPIENT_EMAIL.split(',')[0].trim(),
  });
}

/**
 * 대상 스프레드시트 조회
 */
function getTargetSpreadsheet() {
  if (CONFIG.SPREADSHEET_ID) {
    return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  }
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) {
    throw new Error('연결된 스프레드시트가 없습니다. 시트에서 열거나 CONFIG.SPREADSHEET_ID를 지정하세요.');
  }
  return active;
}

/**
 * '문의내역' 시트 조회 또는 최초 자동 생성/서식 지정
 */
function getOrCreateInquirySheet(spreadsheet) {
  let sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(CONFIG.SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    const headerRange = sheet.getRange(1, 1, 1, SHEET_HEADERS.length);
    headerRange.setValues([SHEET_HEADERS]);
    headerRange
      .setBackground('#0c1b33')
      .setFontColor('#ffffff')
      .setFontWeight('bold')
      .setFontSize(10)
      .setHorizontalAlignment('center')
      .setVerticalAlignment('middle');

    sheet.setRowHeight(1, 34);
    sheet.setFrozenRows(1);

    SHEET_COLUMN_WIDTHS.forEach((width, index) => {
      sheet.setColumnWidth(index + 1, width);
    });
  }

  return sheet;
}

/**
 * JSON(text/plain) 및 Form(application/x-www-form-urlencoded) 요청 파싱
 */
function parsePayload(e) {
  if (!e) return null;

  if (e.postData && typeof e.postData.contents === 'string' && e.postData.contents.trim()) {
    const raw = e.postData.contents.trim();
    if (raw.startsWith('{')) {
      try {
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : null;
      } catch (_err) {
        return null;
      }
    }
  }

  if (e.parameter && Object.keys(e.parameter).length > 0) {
    return e.parameter;
  }

  return null;
}

/**
 * CacheService 기반 분당 요청 수 제한
 */
function isRateLimited() {
  try {
    const cache = CacheService.getScriptCache();
    const bucket = Math.floor(Date.now() / (CONFIG.RATE_LIMIT_WINDOW_SEC * 1000));
    const key = `inq_rl_${bucket}`;
    const current = Number(cache.get(key) || '0');
    if (current >= CONFIG.RATE_LIMIT_MAX) {
      return true;
    }
    cache.put(key, String(current + 1), CONFIG.RATE_LIMIT_WINDOW_SEC + 10);
    return false;
  } catch (_err) {
    return false;
  }
}

/**
 * 유틸리티 함수들
 */
function generateInquiryId(date) {
  const datePart = Utilities.formatDate(date, CONFIG.TIMEZONE, 'yyyyMMdd');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `INQ-${datePart}-${suffix}`;
}

function normalizeString(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.replace(/\u0000/g, '').trim().slice(0, maxLen);
}

function normalizeSingleLine(value, maxLen) {
  return normalizeString(value, maxLen).replace(/[\r\n\t]+/g, ' ');
}

function stripHeaderNewlines(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

function isValidEmail(value) {
  return typeof value === 'string' && value.length <= 150 && EMAIL_REGEX.test(value.trim());
}

function sanitizeHttpUrl(value) {
  if (!value) return '';
  return /^https?:\/\//i.test(value) ? value : '';
}

/**
 * Google Sheets 수식 인젝션 방지 (=, +, -, @, TAB, CR로 시작하는 텍스트 무력화)
 */
function sanitizeForSheet(value) {
  const str = String(value || '');
  if (!str) return '';
  if (/^[=+\-@\t\r]/.test(str) || /^[=+\-@\t\r]/.test(str.trimStart())) {
    return `'${str}`;
  }
  return str;
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * [최초 1회 권한 승인 및 동작 테스트용 함수]
 * Apps Script 에디터 상단에서 'testInquiry' 선택 후 [실행]을 누르면:
 * 1) 스프레드시트·메일 발송 권한 승인 팝업이 뜹니다.
 * 2) '문의내역' 시트와 헤더가 자동 생성되고 테스트 행 1건이 기록됩니다.
 * 3) CONFIG.RECIPIENT_EMAIL로 실제 테스트 알림 메일이 발송됩니다.
 */
function testInquiry() {
  const result = processInquiry({
    name: '[테스트] 홍길동 / 테스트업체',
    contact: CONFIG.RECIPIENT_EMAIL.split(',')[0].trim(),
    type: '반응형 홈페이지',
    budget: '2주 이내 / 테스트',
    message: 'Google Apps Script 연동 테스트 메시지입니다.\n이 메일과 시트 행이 보이면 정상 작동합니다.',
    sourceUrl: 'https://example.com',
  });
  console.log('[testInquiry 완료]', JSON.stringify(result));
}
