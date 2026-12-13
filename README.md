# 새봄 입시계산기 (saebom-edu-calc)

수능·내신 계산기 5종과 입시·학습 가이드 31편으로 구성된 **정적 HTML/CSS/JS 사이트**입니다.
빌드 도구가 필요 없으며, GitHub Pages·Cloudflare Pages·Netlify 어디에 올려도 그대로 동작합니다.

- 사이트 이름: 새봄 입시계산기
- 주소: https://calc.saebomstudy.com
- 문의: contact@saebomstudy.com
- 제작 목적: Google AdSense 수익화용 교육 유틸리티 허브

## 폴더 구조

```
saebom-edu-calc/
├── index.html                 # 홈 (도구 5종 + 가이드 목록 + 2028 제도 요약 + FAQ)
├── 404.html                   # 오류 페이지 (자체 스타일, 경로 자동 계산)
├── about.html                 # 사이트 소개
├── privacy.html               # 개인정보처리방침 (AdSense·쿠키 고지 포함)
├── terms.html                 # 이용약관
├── contact.html               # 문의 안내
├── robots.txt
├── sitemap.xml
├── ads.txt                    # AdSense 게시자 ID
├── assets/
│   ├── css/style.css          # 공통 스타일 (반응형)
│   └── js/
│       ├── site.js            # 모바일 메뉴·현재 페이지 표시
│       ├── gpa.js             # 내신 가중평균 계산
│       ├── suneung-min.js     # 수능 최저학력기준 조합 판정
│       ├── target-score.js    # 기말고사 목표점수 역산
│       ├── timer.js           # D-Day + 교시별 타이머
│       └── mock-record.js     # 모의고사 성적 기록·추이·최저 조합
├── tools/
│   ├── gpa.html               # 내신 등급 평균 계산기
│   ├── suneung-min.html       # 수능 최저학력기준 체커
│   ├── target-score.html      # 기말고사 목표점수 역산기
│   ├── timer.html             # 수능 D-Day & 타이머
│   └── mock-record.html       # 모의고사·수능 성적 기록 플래너
└── guides/
    ├── index.html
    ├── naesin-grade-calculation.html     # 내신 등급 계산법
    ├── 2028-five-grade-system.html       # 5등급제 vs 9등급제
    ├── five-grade-naesin-strategy.html   # 5등급제 내신 준비 전략
    ├── 2028-integrated-csat.html         # 2028 통합형 수능
    ├── percentile-vs-standard-score.html # 백분위·표준점수·등급
    ├── suneung-minimum-sum.html          # 수능 최저 ‘합’ 계산법
    ├── suneung-minimum-types.html        # 수능 최저 유형 다섯 가지
    ├── suneung-english-absolute.html     # 영어 절대평가
    ├── math-elective-score.html          # 수학 선택과목 표점 구조
    ├── tamgu-reflection-method.html      # 탐구 반영 방식
    ├── highschool-credit-system.html     # 고교학점제 진로선택과목
    ├── naesin-reflection-ratio.html      # 내신 반영비율·진로선택 환산
    ├── jonghap-vs-gyogwa.html            # 학종 vs 교과
    ├── susi-vs-jeongsi-selection.html    # 수시 vs 정시 판단
    ├── grade3-susi-calendar.html         # 고3 수시 캘린더
    ├── jeongsi-three-group.html          # 정시 3단계·가나다군
    ├── exam-score-backward.html          # 반영비율로 목표점수 역산
    ├── exam-time-management.html         # 수능 시간 배분
    ├── exam-two-week-plan.html           # 시험 2주 전 대비표
    ├── csat-day-routine.html             # 수능 당일 루틴
    ├── mock-exam-utilization.html        # 6·8월 모평 활용법
    ├── math-error-note.html              # 수학 오답노트
    ├── math-study-routine.html           # 수학 3단계 학습법
    ├── spaced-repetition.html            # 복습 주기 설계
    ├── performance-assessment.html       # 수행평가 관리
    ├── winter-break-plan.html            # 겨울방학 학습 설계
    └── saenggibu-record.html             # 학생부 세특·창체 관리
```

## 로컬에서 확인하기

```bash
cd saebom-edu-calc
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 열기
```

## 배포

### GitHub Pages (현재 설정)

1. 저장소 Settings → Pages → Source: **Deploy from a branch**, Branch: `main` / `/ (root)`
2. `main`에 푸시하면 1~2분 안에 `https://calc.saebomstudy.com/` 에 반영됩니다.

모든 내부 링크가 **상대 경로**라서 하위 경로 배포(`/saebom-edu-calc/`)와
커스텀 도메인 루트 배포 모두에서 그대로 동작합니다.

### Cloudflare Pages

- Build command: 없음
- Build output directory: `/` (저장소 루트)

## 콘텐츠 수정 시 주의

- 헤더·푸터는 모든 페이지에 복제되어 있습니다. 네비게이션 항목을 바꾸면 전체 HTML을 함께 수정해야 합니다
  (`grep -rl "site-nav" .` 로 대상 확인).
- 계산 로직은 `assets/js/*.js`에 있고, 결과 공식은 각 도구 페이지 하단의 ‘계산식’ 박스와 일치해야 합니다.
- 연도·일정 관련 문구는 `2027학년도/2028학년도`처럼 명시해 두었습니다. 새 학년도 정보가 확정되면
  `tools/timer.html`의 시험일 목록과 가이드의 일정 부분을 갱신하세요.
- 제도 관련 서술은 교육부·한국교육과정평가원·한국대학교육협의회 발표 자료를 기준으로 하며,
  대학별 세부 기준은 “모집요강 확인”으로 안내합니다.
- 새 가이드를 추가하면 `sitemap.xml`의 `<loc>`와 `guides/index.html`, 홈의 가이드 목록에 함께 반영하세요.

## 계산 로직 요약

| 도구 | 핵심 공식 |
| --- | --- |
| 내신 평균 | Σ(이수단위 × 등급) ÷ Σ(이수단위), 학년별 비율 가중 |
| 수능 최저 | n개 영역 조합 중 최소 등급 합 ≤ m (탐구 4가지 반영 방식 지원) |
| 목표점수 역산 | (목표 − 확보점수) ÷ 기말 반영비율 × 100 |
| D-Day | 시험일 0시 − 오늘 0시 (일 단위) |
| 성적 기록 | 영역별 평균, 상위 n개 등급 합, 직전 회차 대비 변화 |

## 라이선스

콘텐츠와 코드의 저작권은 사이트 운영자에게 있습니다. 자세한 이용 조건은 `terms.html`을 참고하세요.
