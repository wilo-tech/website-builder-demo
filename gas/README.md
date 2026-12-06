# Google Apps Script 견적/문의 연동 가이드

별도 백엔드 서버나 유료 플랜 없이 **Google Sheets 자동 저장 + Gmail 실시간 알림**을 구현하기 위한 재사용 템플릿입니다.  
향후 다른 외주/클라이언트 정적 홈페이지(Vercel, GitHub Pages, Cloudflare Pages, Netlify 등)에도 그대로 재사용할 수 있습니다.

---

## 1. Google Sheets & Apps Script 생성 (약 2분)

1. Google Sheets에서 새 스프레드시트를 만듭니다. (예: `와일로소프트 문의내역`)
2. 상단 메뉴 **`확장 프로그램` → `Apps Script`** 클릭
3. 기본 `Code.gs` 내용을 모두 지우고, 이 폴더의 `Code.gs` 전체를 복사·붙여넣기 후 **저장 (`Cmd+S`)**
4. 상단 `CONFIG`에서 수신 이메일(`RECIPIENT_EMAIL`)과 브랜드명(`BRAND_NAME`) 확인

---

## 2. 최초 권한 승인 & 동작 테스트

1. Apps Script 에디터 상단 함수 선택 드롭다운에서 **`testInquiry`** 선택 → **`실행`** 클릭
2. **`권한 검토`** → 본인 Google 계정 선택
3. *"Google에서 확인하지 않은 앱"* 화면이 나오면 **`고급` → `(프로젝트명)(으)로 이동(안전하지 않음)` → `허용`** 클릭  
   *(본인이 직접 만든 개인 스크립트라서 나타나는 정상 안내입니다.)*
4. 스프레드시트에 **`문의내역`** 탭이 자동 생성되고, `kimsh3784@gmail.com`으로 테스트 메일이 도착했는지 확인합니다.

---

## 3. 웹 앱(Web App)으로 배포

1. 우측 상단 **`배포` → `새 배포`** 클릭
2. 유형 선택(톱니바퀴) → **`웹 앱`**
3. 아래 두 항목을 **반드시** 다음과 같이 설정:
   - **다음 사용자 권한으로 실행**: `나 (본인 계정)`
   - **액세스 권한이 있는 사용자**: `모든 사용자`  
     *(※ `나만`으로 두면 브라우저에서 Google 로그인 페이지로 리다이렉트되며 CORS 오류가 발생합니다.)*
4. **`배포`** 클릭 후 생성된 **웹 앱 URL** 복사  
   예: `https://script.google.com/macros/s/AKfycbx.../exec`
5. 복사한 URL을 브라우저 새 탭에 열어 `{"ok":true,"service":"와일로소프트 (WILOSOFT)",...}` JSON이 나오는지 확인합니다.

---

## 4. 홈페이지에 URL 연결

루트 [main.js](../main.js) 상단의 `GAS_WEB_APP_URL`에 방금 복사한 `/exec` URL을 붙여넣고 GitHub에 푸시하면 완료됩니다.

```js
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/여기에_배포ID/exec';
```

> URL이 비어 있는(`''`) 상태에서는 안전하게 기본 `mailto:`(메일 앱 열기) 방식으로 자동 폴백됩니다.

---

## 5. 추후 코드 수정 시 주의사항

- `Code.gs`를 수정하고 저장만 하면 배포된 웹 앱에 반영되지 않습니다.
- **`배포` → `배포 관리` → 연필(수정) 아이콘 → 버전: `새 버전` → `배포`**를 누르면 **기존 `/exec` URL을 그대로 유지**하면서 새 코드가 반영됩니다.

## 6. 핵심 기술 포인트 (재사용 참고)

- **CORS 우회**: `application/json` 대신 `Content-Type: text/plain;charset=utf-8` + `redirect: 'follow'`로 `fetch` 요청해야 브라우저 프리플라이트(`OPTIONS`) 차단 없이 실제 JSON 응답을 받을 수 있습니다.
- **보안 처리**:
  - Google Sheets 수식 인젝션(`=`, `+`, `-`, `@` 시작값 `'` 접두사 이스케이프)
  - 이메일 HTML 이스케이프 & 헤더 줄바꿈 제거
  - 숨김 허니팟 필드(`website`) + 초고속 봇 차단 + `CacheService` 분당 요청 제한
  - `LockService`로 동시 제출 시 시트 행 충돌 방지
- **발송 한도**: 무료 개인 Gmail 기준 `MailApp` 일일 발송 한도는 **100통/일**입니다. 한도를 초과해도 **스프레드시트 저장은 계속 유지**되며 `메일발송` 열에 실패 사유가 기록됩니다.
- **고객 자동 회신**: `CONFIG.ENABLE_AUTO_REPLY`를 `true`로 바꾸면 이메일을 남긴 방문자에게 접수 확인 메일도 자동 발송됩니다. (1건당 메일 2통 소진)
