# SHINJU · 신주기업㈜ 공식 홈페이지

> Powering Today. Engineering Tomorrow.
> 오늘의 전기를 연결하고, 내일의 에너지를 설계합니다.

빌드 과정이 없는 정적 웹사이트(HTML · CSS · JavaScript)입니다. 파일을 그대로 정적 호스팅에 올리면 동작합니다.
제품·회사 정보는 `data/*.json` 파일에 분리되어 있어 코드를 몰라도 수정할 수 있습니다.

**현재 상태: 개발 프리뷰** — 검색엔진 노출 차단(noindex), 상단 PREVIEW 띠, 문의 전송 미연동 상태입니다.

---

## 1. 로컬에서 보기

제품 데이터를 `fetch`로 읽기 때문에 `index.html`을 더블클릭(file://)하면 제품·메뉴가 표시되지 않습니다. 아래처럼 간단한 로컬 서버로 여세요.

```bash
cd shinju-website
python3 -m http.server 8000      # 또는: npx serve .
```

브라우저에서 http://localhost:8000 접속.

## 2. 폴더 구조

```
shinju-website/
├─ index.html                     메인
├─ company/                       기업소개 (회사소개·비전·브랜드·연혁·오시는 길)
├─ business/                      사업소개 개요
│  ├─ electrical/                 전기배선기구 (SJ ELECOM)
│  ├─ manufacturing/              제조역량
│  └─ energy/                     신재생에너지 (Zephyros)
├─ products/                      제품 목록 (검색·카테고리 필터)
│  └─ view/?slug=모델           제품 상세
├─ technology/                    기술·품질
├─ projects/                      사업실적 (검증 전 비공개 안내)
├─ resources/                     자료실
├─ contact/                       문의하기 (?type=quote|trade|dealer|energy|manufacturing|resource|etc&model=...)
├─ privacy/                       개인정보처리방침 (초안)
├─ 404.html · robots.txt · sitemap.xml
├─ netlify.toml                   Netlify 배포 설정
├─ data/
│  ├─ site.json                   회사정보·사업영역·설비·Zephyros·자료실·문의유형·설정
│  └─ products.json               제품 카테고리 및 제품
├─ assets/css/style.css           디자인 (상단 :root 에 컬러·폰트 토큰)
├─ assets/js/app.js               공통 헤더/푸터·메뉴 + 페이지 기능
└─ assets/img/                    이미지 (electrical / manufacturing / zephyros / brand)
```

헤더·푸터·메뉴는 `assets/js/app.js` 상단의 `NAV` 배열과 `renderHeader`/`renderFooter`에서 한 곳에서 관리됩니다.

## 3. 콘텐츠 수정 방법

### 제품 추가·수정 — `data/products.json`
`products` 배열에 항목을 추가합니다. 저장 후 새로고침하면 목록·검색·상세에 바로 반영됩니다.

```json
{
  "id": "sj-c7503", "slug": "sj-c7503",
  "category": "socket",
  "nameKo": "매입 접지 1구 콘센트", "model": "SJ-C7503",
  "ratings": ["2P 16A 250V"], "ratedCurrentA": 16, "ratedVoltageV": 250, "poles": 2,
  "mounting": "매입형", "dimensions": null, "certification": null,
  "summary": "제품 설명 한두 문장",
  "imagePaths": ["assets/img/electrical/파일명.jpg"],
  "drawingPaths": ["assets/img/electrical/도면.webp"],
  "downloads": [{ "title": "규격서", "file": "assets/files/sj-c7503.pdf" }],
  "source": "자료 출처", "verificationStatus": "verified",
  "publicStatus": "public", "availability": "available", "updatedAt": "2027-01-10"
}
```

| 필드 | 의미 |
|---|---|
| `publicStatus` | `public` 항상 공개 · `hold` 프리뷰 모드에서만 표시 · `hidden` 표시 안 함 |
| `verificationStatus` | `verified` 이면 사양을 공개 모드에서도 표시. 그 외에는 프리뷰에서만 “2023 카탈로그 · 검증 전” 배지와 함께 표시 |
| `dimensions`, `certification` | 값이 없으면(null) 화면에 행이 나타나지 않습니다 |
| `downloads` | 승인된 파일만 넣으세요. 비어 있으면 “자료 요청” 버튼이 문의로 연결됩니다 |

단가·원가·재고는 넣지 마세요(공개 파일입니다).

### 카테고리 — `products.json` 의 `categories`
`id`, `nameKo`, `nameEn`, `desc`, `image`. 메인·전기배선기구 페이지 카드와 제품 필터에 사용됩니다.

### 회사 정보·자료실·Zephyros — `data/site.json`
- `company`: 법인명, 주소, 전화, 팩스, 이메일, 사업자번호, 대표자, 설립연도. **빈 값은 화면에 표시되지 않습니다.** (설립연도는 확인 전까지 비워 두세요.)
- `resources`: 자료실 목록. 파일을 `assets/files/`에 넣고 `"file": "assets/files/catalog.pdf", "approved": true` 로 바꾸면 다운로드 버튼이 생깁니다.
- `zephyros.catalogSpecs.publicStatus`: `hold`(프리뷰에서만 2023 사양표 표시) → 검증 후 `public`.
- `projects`: 검증된 실적이 생기면 추가할 자리(현재 화면은 준비 중 안내).
- `settings.previewMode`: 공개 전환 시 `false` (아래 6번 참고).

### 이미지 추가
1. 원본은 따로 보관하고, 웹용으로 가로 1600px 이하 · JPG/WebP로 줄여 `assets/img/<분류>/` 에 넣습니다.
2. JSON의 `imagePaths` / `image` 에 사이트 루트 기준 경로(`assets/img/...`)를 적습니다.
3. 경로가 틀리면 깨진 이미지 대신 “이미지를 불러올 수 없습니다” 상자가 표시됩니다.

## 4. 문의 폼 연동

현재는 `site.json` → `settings.contactEndpoint` 가 비어 있어 **“문의 전송 미연동”** 을 표시하고, 입력 검증만 하며 실제로 보내지 않습니다(성공을 가장하지 않음).

연동 방법(택1):
- **폼 서비스(가장 간단)**: Formspree 등에서 폼을 만들고 받은 주소(예: `https://formspree.io/f/xxxx`)를 `contactEndpoint` 에 입력. 수신 이메일은 서비스 관리화면에서 설정합니다.
- **자체 서버/서버리스 함수**: JSON `POST`(필드: type, company, name, email, phone, model, quantity, message, consent)를 받아 메일을 보내는 엔드포인트를 만들고 주소를 입력. 메일 계정·API 키는 서버 환경변수에만 두세요. 예시는 `.env.example`.
- 폼에는 허니팟(스팸 방지)과 중복 제출 방지가 들어 있습니다. 서버 측 검증·전송 제한은 연동하는 쪽에서 추가하세요.

연동 후 개인정보처리방침(`privacy/index.html`)의 보유 기간·처리 위탁 항목을 실제 운영에 맞게 갱신해야 합니다.

## 5. 배포

빌드가 없으므로 폴더 전체를 올리면 됩니다.

### Netlify (이전 예정 호스팅)
배포 설정은 저장소 루트의 `netlify.toml` 에 있습니다. 화면에서 빌드 값을 따로 입력할 필요가 없습니다.

**1단계. 저장소 연결 (도메인과 무관하게 바로 가능)**
1. https://app.netlify.com/start/git 접속 → **Connect GitHub** → GitHub 권한 화면에서 승인.
   저장소 범위를 물으면 `Only select repositories` 에서 `shinju-website` 만 선택합니다.
2. `csw010608/shinju-website` 선택 → Branch `main`, Build command 비움, Publish directory `.` 확인 → 배포.
3. 새 프로젝트는 비공개로 시작할 수 있습니다. 외부에 보이게 하려면 프로젝트의 공개 설정(Project visibility)을 Public으로 바꿉니다.
4. `https://<프로젝트명>.netlify.app` 에서 메인, 제품 목록, 제품 상세, 없는 주소(404)를 확인합니다.

이후 `main` 에 반영되는 변경은 자동으로 배포됩니다.

**2단계. 도메인 전환 (1단계 확인 후)**
1. 프로젝트 → Domain management → Add a domain → Add a domain you already own → `shinju.co.kr`.
2. Netlify 팀의 Domains → `shinju.co.kr` 에서 GitHub Pages용 레코드(`@` A `185.199.108~111.153`, `www` CNAME `csw010608.github.io`)를 Netlify 프로젝트용 레코드로 교체합니다. 다른 레코드(MX, TXT 등)가 있으면 건드리지 않습니다.
3. 도메인 등록업체(아사달)의 네임서버가 `dns1~dns4.p07.nsone.net` 으로 레지스트리에 등록되어 있어야 접속됩니다. 확인: https://rdap.kisa.or.kr/domain/shinju.co.kr (`inactive` 이면 미등록)
4. HTTPS 인증서 발급과 `https://shinju.co.kr`, `https://www.shinju.co.kr` 접속을 확인합니다.

**3단계. GitHub Pages 정리 (2단계 확인 후)**
- Settings → Pages 를 끄고 `CNAME`, `.nojekyll` 을 삭제합니다. 그 전까지는 되돌릴 수 있도록 그대로 둡니다.

### GitHub Pages (현재 설정, 이전 완료 전까지 유지)
1. GitHub에 비공개/공개 저장소를 만들고 이 폴더를 push.
2. Settings → Pages → Source: `Deploy from a branch`, Branch: `main` / `(root)`.
3. `https://<계정>.github.io/<저장소>/` 로 열립니다. 모든 경로가 상대경로라 하위 경로에서도 동작합니다(단, 404 페이지는 도메인 루트 배포 기준).
4. 저장소 루트의 `.nojekyll` 파일은 그대로 두세요.


### 일반 웹호스팅(FTP)
- 폴더 내용을 웹 루트(`public_html` 등)에 업로드.

### 도메인 (www.shinju.co.kr)
- **도메인 소유권과 기존 사이트 백업을 확인한 뒤에만** 연결하세요. 기존 사이트를 덮어쓰지 않습니다.
- 호스팅 서비스의 Custom domain 설정에 `www.shinju.co.kr` 추가 → 도메인 관리 업체 DNS에 안내된 CNAME/A 레코드 등록 → HTTPS 인증서 발급 확인.
- 기존 사이트 주소가 있다면 주요 URL을 새 주소로 301 리다이렉트할 목록을 만드세요.

## 6. 공개(운영) 전환 체크리스트

1. `data/site.json` → `settings.previewMode: false` (PREVIEW 띠, 검증 전 제품·사양 숨김)
2. 확인된 제품만 `publicStatus: "public"`, 사양 확인된 제품은 `verificationStatus: "verified"`
3. 모든 HTML의 `<meta name="robots" content="noindex, nofollow">` 줄 삭제
   (한 번에: `grep -rl 'noindex, nofollow' --include=*.html . | xargs sed -i '/noindex, nofollow/d; /개발 프리뷰: 공개 전까지/d'`)
4. `robots.txt` 를 `Allow: /` 로 바꾸고 Sitemap 줄 주석 해제, `sitemap.xml`·canonical 의 도메인 확인
5. 문의 폼 연동 및 실제 수신 테스트, 개인정보처리방침 확정
6. 회사 정보(주소·전화·팩스·이메일) 재확인

## 7. 기술 메모

- 폰트: Pretendard(한글) · Montserrat(영문) CDN. 불러오지 못하면 시스템 산세리프로 대체됩니다.
- 접근성: 본문 바로가기, 키보드 포커스 표시, 메뉴 aria 속성, Esc로 모바일 메뉴 닫기, 이미지 alt, `prefers-reduced-motion` 시 애니메이션 해제.
- 반응형: 360 / 390 / 768 / 1280 / 1440px 에서 가로 스크롤 없음 확인.
- 제품 상세 URL은 정적 호스팅 호환을 위해 `/products/view/?slug=모델` 형식입니다. `/products/sj-c7503` 형태가 필요하면 Next.js 등으로 이전하거나 호스팅의 리라이트 규칙을 사용하세요.
- 분석 도구(GA 등)는 미설치. 설치 시 개인정보(이메일 등)를 이벤트로 보내지 마세요.

## 8. 이미지 출처 (전달 패키지 기준)

| 사이트 경로 | 원본 | 비고 |
|---|---|---|
| `assets/img/manufacturing/01~05-factory.jpg` | `assets/manufacturing/` | 가로 1600px 이하로 축소만 함 |
| `assets/img/electrical/*` | `assets/electrical/` | 원본 그대로 (확대·수정 없음) |
| `assets/img/zephyros/01-cover.jpg` | `zephyros/01-cover.jpg` | 원본 |
| `assets/img/zephyros/outdoor-lighting-config.jpg`, `battery-module.jpg` | `zephyros/05-battery-config.jpg` | 구성도·배터리 사진 부분만 자름 (검증 전 성능 문구 제외) |
| `assets/img/zephyros/turbine-unit.jpg`, `controller.jpg` | `zephyros/04-wind-controller.jpg` | 제품 사진 부분만 자름 (검증 전 문구 제외) |
| `assets/img/brand/og-image.jpg` | `manufacturing/01-factory.jpg` | 공유 미리보기용 1200×630 |

사용하지 않은 원본: `zephyros/02, 03, 06~12` — 검증 전 성능 주장, 2022 시장 그래프, 예상 발전량 표, 설치사례(귀속 미확인), 담당자 개인 연락처가 포함되어 공개 사이트에서 제외했습니다.
