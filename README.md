# 새봄 입시계산기 (saebom-edu-calc)

수능·내신 계산기 4종과 입시·학습 가이드 10편으로 구성된 **정적 HTML/CSS/JS 사이트**입니다.
빌드 도구가 필요 없으며, GitHub Pages·Cloudflare Pages·Netlify 어디에 올려도 그대로 동작합니다.

- 사이트 이름: 새봄 입시계산기
- 문의: contact@saebomstudy.com
- 제작 목적: Google AdSense 수익화용 교육 유틸리티 허브

## 폴더 구조

```
adsense-edu-hub/
├── index.html                 # 홈 (도구 4종 + 가이드 목록 + FAQ)
├── 404.html                   # 오류 페이지 (자체 스타일, 경로 자동 계산)
├── about.html                 # 사이트 소개
├── privacy.html               # 개인정보처리방침 (AdSense·쿠키 고지 포함)
├── terms.html                 # 이용약관
├── contact.html               # 문의 안내
├── robots.txt
├── sitemap.xml
├── ads.txt                    # AdSense 게시자 ID 템플릿 (주석 상태)
├── assets/
│   ├── css/style.css          # 공통 스타일 (반응형)
│   └── js/
│       ├── site.js            # 모바일 메뉴·현재 페이지 표시
│       ├── gpa.js             # 내신 가중평균 계산
│       ├── suneung-min.js     # 수능 최저학력기준 조합 판정
│       ├── target-score.js    # 기말고사 목표점수 역산
│       └── timer.js           # D-Day + 교시별 타이머
├── tools/
│   ├── gpa.html               # 내신 등급 평균 계산기
│   ├── suneung-min.html       # 수능 최저학력기준 체커
│   ├── target-score.html      # 기말고사 목표점수 역산기
│   └── timer.html             # 수능 D-Day & 타이머
└── guides/
    ├── index.html
    ├── naesin-grade-calculation.html   # 내신 등급 계산법
    ├── 2028-five-grade-system.html     # 2028 5등급제 vs 9등급제
    ├── suneung-minimum-sum.html        # 수능 최저 ‘합’ 계산법
    ├── percentile-vs-standard-score.html # 백분위·표준점수·등급
    ├── jonghap-vs-gyogwa.html          # 학종 vs 교과
    ├── highschool-credit-system.html   # 고교학점제 진로선택과목
    ├── exam-time-management.html       # 국어 80분·수학 100분 시간 배분
    ├── mock-exam-utilization.html      # 6·9월 모평 활용법
    ├── math-error-note.html            # 수학 오답노트
    └── exam-score-backward.html        # 반영비율로 목표점수 역산
```

## 로컬에서 확인하기

```bash
cd adsense-edu-hub
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 열기
```

## 배포

### GitHub Pages (현재 설정)

1. 저장소 Settings → Pages → Source: **Deploy from a branch**, Branch: `main` / `/ (root)`
2. 잠시 후 `https://<계정>.github.io/saebom-edu-calc/` 에서 열립니다.

모든 내부 링크가 **상대 경로**라서 하위 경로 배포(`/saebom-edu-calc/`)와
커스텀 도메인 루트 배포 모두에서 그대로 동작합니다.

### Cloudflare Pages

- Build command: 없음
- Build output directory: `/` (저장소 루트)

## AdSense 승인 후 해야 할 일 (5단계)

1. **게시자 ID 발급** — AdSense에서 사이트(`https://<도메인>`) 추가 후 `ca-pub-XXXXXXXXXXXXXXXX` 확인
2. **ads.txt 작성** — `ads.txt`에서 주석 처리된 줄을 실제 값으로 교체
   ```
   google.com, pub-실제게시자ID, DIRECT, f08c47fec0942fa0
   ```
3. **로더 스크립트 주석 해제** — 각 HTML `<head>` 안의
   `<!-- ▼ Google AdSense 로더 ... -->` 블록에서 `ca-pub-XXXXXXXXXXXXXXXX`을 실제 값으로 바꾸고 주석을 해제
4. **광고 슬롯 주석 해제** — 각 페이지의 `<!-- ▼ 광고 영역 ... -->` 블록에서 `data-ad-slot` 값(10자리)을 넣고 주석 해제
   - 홈: 상단 리더보드
   - 도구 페이지: 본문 상단·중단
5. **도메인 일괄 치환** — 커스텀 도메인을 연결했다면 아래를 모두 교체
   - 모든 HTML의 `<link rel="canonical">`, `og:url`
   - `sitemap.xml`의 `<loc>`
   - `robots.txt`의 `Sitemap:` 줄
   - `index.html`의 JSON-LD(`url`)

> 광고 슬롯은 페이지당 3개 이하로 유지하는 것이 레이아웃과 사용자 경험에 유리합니다.
> 광고가 로드되지 않아도 `min-height`가 잡혀 레이아웃이 밀리지 않습니다.

## 콘텐츠 수정 시 주의

- 헤더·푸터는 모든 페이지에 복제되어 있습니다. 네비게이션 항목을 바꾸면 20개 파일을 함께 수정해야 합니다
  (`grep -rl "site-nav" .` 로 대상 확인).
- 계산 로직은 `assets/js/*.js`에 있고, 결과 공식은 각 도구 페이지 하단의 ‘계산식’ 박스와 일치해야 합니다.
- 연도·일정 관련 문구는 `2027학년도/2028학년도`처럼 명시해 두었습니다. 새 학년도 정보가 확정되면
  `tools/timer.html`의 시험일 목록과 가이드의 일정 부분을 갱신하세요.

## 계산 로직 요약

| 도구 | 핵심 공식 |
| --- | --- |
| 내신 평균 | Σ(이수단위 × 등급) ÷ Σ(이수단위), 학년별 비율 가중 |
| 수능 최저 | n개 영역 조합 중 최소 등급 합 ≤ m (탐구 4가지 반영 방식 지원) |
| 목표점수 역산 | (목표 − 확보점수) ÷ 기말 반영비율 × 100 |
| D-Day | 시험일 0시 − 오늘 0시 (일 단위) |

## 라이선스

콘텐츠와 코드의 저작권은 사이트 운영자에게 있습니다. 자세한 이용 조건은 `terms.html`을 참고하세요.
