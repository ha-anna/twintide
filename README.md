![twintide: velog vs dev.to tag trends](docs/design/assets/banner.png)

# twintide

**한국어** | [English](README.en.md)

한국 개발자(velog)와 해외 개발자(dev.to)가 요즘 어떤 주제로 글을 쓰는지, 트렌딩 글의 태그로 나란히 비교하는 웹 서비스입니다.

> 서강대학교 CSE4177 인터넷 프로그래밍 및 응용 (2026년 2학기) 기말 프로젝트

## 데모

- 데모 URL: [twintide.vercel.app](https://twintide.vercel.app/)
- 시연 영상: [YouTube](https://youtu.be/TZv1kF5eLRQ)

![개요 화면](docs/design/assets/twintide-full-page.png)

## 주요 기능

- **기간 선택**: 최근 1일, 3일, 5일, 7일 중 선택하거나, 달력에서 시작일과 종료일을 직접 선택 (최대 31일). 모든 화면에 함께 적용
- **요약 카드**: 수집한 글 수, 공통 태그 수, 가장 큰 차이, 사이트별 1위 태그
- **태그 점유율 비교**: 양쪽에서 모두 쓰인 태그를 velog와 dev.to로 나눠 비교 (차이 큰 순, 사이트별 정렬)
- **급상승 태그**: 선택 기간 내 점유율이 가장 많이 오른 태그, 일별 추이 스파크라인 차트
- **커뮤니티별 특징 태그**: 한쪽에서만 주로 쓰이는 태그 (예: 회고, 코딩테스트 / webdev, career)
- **인기 글**: 사이트별 트렌딩 상위 글, 원문으로 연결
- **태그 목록**: 기간 내 모든 태그를 공통 / velog만 / dev.to만으로 필터링하고 검색
- **태그 상세**: 태그를 클릭하면 해당 태그의 점유율, 순위, 글 수, 일별 추이, 인기 글을 한눈에 확인
- **데이터 소개**: 데이터 수집 방법과 계산 방식 설명

## 데이터 수집

| 출처   | 방식                                                                                                                                                                 | 비고                                         |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| velog  | Puppeteer(puppeteer-extra-plugin-stealth)로 일간 트렌딩 목록(`/trending/day`)을 수집하고 게시글 페이지에서 태그 추출. GraphQL API가 차단되면 Puppeteer 스크롤로 대체 | 공개 API가 없고 화면이 JavaScript로 렌더링됨 |
| dev.to | 공식 Forem API (`/api/articles?top=1`, 최근 하루 인기 글)                                                                                                            | 공개 API 사용                                |

- 제목, 작성자, 태그, 원문 링크만 저장합니다. **본문은 저장하지 않습니다.**
- 요청 사이에 간격을 두고, User-Agent는 일반 브라우저로 설정합니다.
- 하루 두 번(08:00, 21:00 KST) 수집합니다. GitHub의 예약 실행(cron)이 제때 동작하지 않아서, 외부 스케줄러([cron-job.org](https://cron-job.org))가 GitHub API로 워크플로를 실행합니다 (`workflow_dispatch`). velog가 클라우드 서버 IP의 요청을 차단하는 경우, macOS `launchd` 스케줄러로 로컬에서 수집합니다.
- 두 사이트 모두 **일간** 목록을 수집하므로, "최근 N일"은 그 기간에 트렌딩에 오른 글을 뜻합니다.

### 태그 정리

velog는 한글 태그(`리액트`), dev.to는 영어 태그(`react`)를 주로 쓰기 때문에 그대로는 비교할 수 없습니다. 그래서 수집할 때 태그를 정리합니다.

1. 대소문자, 띄어쓰기, `-`, `_`, `.` 차이를 없앰 (`Next.js` → `nextjs`)
2. 한글 태그를 영어로 번역 (`리액트` → `react`)
3. 같은 뜻의 태그를 하나로 합침 (`reactjs` → `react`, `회고록` → `회고`)
4. 글 형식이나 이벤트를 나타내는 태그는 통계에서 제외 (`discuss`, `showdev`, `sentrychallenge`처럼 `challenge`로 끝나는 태그)

원본 태그(`rawTags`)도 함께 저장해서, 사전이 바뀌면 다시 수집하지 않고 재처리합니다.

### 점유율 계산

점유율 = 선택한 기간에 수집한 글 중 그 태그가 붙은 글의 비율 (사이트별로 따로 계산)

- 두 사이트의 글 수가 다르기 때문에 개수 대신 비율로 비교합니다.
- 같은 글이 여러 날 트렌딩에 있어도 한 번만 셉니다.
- 태그가 없는 글(또는 `discuss`처럼 제외되는 태그만 있는 글)은 계산에서 빠집니다.
- 한쪽에서 2개 이상의 글에 쓰인 태그만 그 사이트의 태그로 봅니다 (공통 / velog만 / dev.to만 구분에 사용).

## 동작 구조

```
cron-job.org / launchd (하루 2회)
  ├─ GitHub Actions (workflow_dispatch)
  └─ 로컬 폴백
       └─ 크롤러 ── velog (Puppeteer + Stealth), dev.to (API)
                       ↓ 태그 정리
                   MongoDB Atlas
                       ↓ 집계 (aggregation)
                   Express API ── /api/stats, /api/tags, /api/daily
                       ↓ JSON
                   React 화면
```

수집(크롤러)과 서비스(API)는 데이터베이스만 공유하고 서로 직접 호출하지 않습니다.

## 기술 스택

| 구분     | 기술                                                                 | 선택 이유                                   |
| -------- | -------------------------------------------------------------------- | ------------------------------------------- |
| Frontend | React 19, Vite, React Router 7, Recharts                             | 수업의 MERN 스택, 빠른 개발 환경, 추이 차트 |
| Backend  | Node.js 22, Express 5, morgan                                        | 수업의 MERN 스택, 간단한 REST API           |
| Database | MongoDB Atlas, Mongoose 9                                            | 태그 배열 저장과 집계(aggregation)에 적합   |
| 수집     | Puppeteer 26 (puppeteer-extra-plugin-stealth), fetch, GitHub Actions | 별도 서버 없이 예약 실행                    |
| 배포     | Vercel (client, server 각각)                                         | 무료, 가장 단순한 배포 구성                 |

## 설계 결정

- **수집과 서비스 분리**: 크롤러와 API는 DB만 공유하므로 한쪽에 문제가 생겨도 다른 쪽은 동작
- **중복 없는 저장**: `{url, week}` 기준 upsert로 하루 두 번 수집해도 한 주에 한 번만 저장하고, 통계에서는 url 기준으로 한 번만 셈
- **원본 태그 보존**: 태그 사전을 고치면 다시 수집하지 않고 재처리
- **출처별 오류 분리**: velog 수집이 실패해도 dev.to는 저장
- **설정 한 곳에서 관리**: 서버와 클라이언트 각각 `config.js`
- **비밀 정보 분리**: DB 주소는 `.env`와 GitHub / Vercel Secrets에만 보관

## 폴더 구조

```
twintide/
├── .github/workflows/   # 수집 예약 실행
├── client/              # React 프론트엔드
│   └── src/
│       ├── components/  # 화면 구성 요소
│       ├── hooks/       # 데이터 불러오기 (useApi)
│       ├── pages/       # 개요, 태그, 태그 상세, 데이터 소개, 404
│       └── utils/
├── server/
│   ├── crawler/         # velog, dev.to 수집, 저장
│   ├── models/          # Mongoose 모델
│   ├── routes/          # Express API
│   ├── scripts/         # 태그 재처리, 태그 리포트
│   └── utils/           # 태그 사전, 통계 계산
└── docs/                # 디자인 문서
```

## API

| 경로                               | 설명                                                     |
| ---------------------------------- | -------------------------------------------------------- |
| `GET /api/stats?start=...&end=...` | 요약 숫자, 상위 20개 태그, 커뮤니티별 특징 태그, 인기 글 |
| `GET /api/tags?start=...&end=...`  | 기간 내 모든 태그                                        |
| `GET /api/daily?start=...&end=...` | 일별 태그 점유율 (추이 분석용)                           |

`start`와 `end`는 `YYYY-MM-DD` 형식이고, 최대 31일까지 선택할 수 있습니다. 이전 버전의 `?days=N` 파라미터도 호환됩니다.

```json
{
    "start": "2026-12-18T00:00:00.000Z",
    "end": "2026-12-25T23:59:59.999Z",
    "updatedAt": "2026-12-25T09:18:10.000Z",
    "dataStart": "2026-12-12T08:01:15.343Z",
    "totals": { "velog": 227, "devto": 1024 },
    "tags": [
        {
            "tag": "ai",
            "velog": 12.9,
            "devto": 52.9,
            "counts": { "velog": 28, "devto": 522 }
        }
    ],
    "sideTags": { "velog": [], "devto": [] },
    "topPosts": { "velog": [], "devto": [] }
}
```

`velog`, `devto`는 점유율(%), `counts`는 글 수입니다. `dataStart`는 수집 가능한 가장 이른 시점입니다.

## 실행 방법

Node.js 22 이상과 MongoDB(Atlas 무료 플랜 가능)가 필요합니다.

**서버**

```bash
cd server
npm install
cp .env.example .env   # MONGODB_URI 입력
npm run crawl          # 처음 한 번 데이터 수집
npm run dev            # http://localhost:3000
```

**클라이언트** (다른 터미널에서)

```bash
cd client
npm install
npm run dev            # http://localhost:5173
```

개발 중에는 Vite가 `/api` 요청을 서버(3000번 포트)로 전달합니다.

### 서버 스크립트

| 명령                  | 설명                                            |
| --------------------- | ----------------------------------------------- |
| `npm run crawl`       | velog, dev.to 수집                              |
| `npm run tag-report`  | 사전에 없는 한글 태그 목록 출력                 |
| `npm run renormalize` | 바뀐 태그 사전을 저장된 모든 글에 다시 적용     |
| `npm run backfill`    | 예전 글에 `lastSeenAt` 값 채우기 (한 번만 실행) |

## 문서

| 문서                                   | 내용                                                                       |
| -------------------------------------- | -------------------------------------------------------------------------- |
| [디자인 가이드](docs/design/README.md) | 컬러, 서체, 로고, 아이콘 ([디자인 과정](docs/design/design-process.ko.md)) |

## 한계

- **짧은 수집 기간**: 2026년 12월부터 수집해서 데이터가 많지 않고, 장기 추세는 볼 수 없습니다.
- **트렌딩 글만 대상**: 두 사이트의 전체 글이 아니라 인기 글만 보기 때문에, 각 커뮤니티 전체를 대표하지는 않습니다.
- **태그 사전은 직접 관리**: 새 한글 태그는 `npm run tag-report`로 찾아 사전에 추가해야 합니다.
- **velog 화면 구조에 의존**: velog 페이지 구조가 바뀌면 크롤러를 고쳐야 합니다.
- **클라우드 IP 차단**: velog가 GitHub Actions 등 클라우드 서버 IP의 요청을 차단하는 경우가 있어, 로컬에서 수집해야 할 수 있습니다.
- **태그를 쓰는 방식의 차이**: dev.to는 글마다 태그를 최대 4개 달고, velog는 태그가 없는 글도 많아서 점유율을 완전히 같은 기준으로 비교하기는 어렵습니다.

## AI 사용

- **사용한 도구**: Claude Code (Claude Opus)
- **사용한 부분**: 코드 리뷰, 디버깅 보조, 태그 사전 제안, README 초안, 커밋 메시지 정리, CSS 문제 해결, 아키텍처 가이드
- **직접 한 부분**: 기획, 비주얼 디자인, 모든 코드 작성, 기능 구현, 배포 설정, 테스트, 최종 판단
- **검증 방법**: 브라우저에서 직접 확인, API 응답 비교 (`curl`), ESLint · Prettier, Vite 빌드 확인

## 데이터 및 저작권

각 게시글의 저작권은 작성자에게 있습니다. 이 프로젝트는 트렌드 분석을 위해 메타데이터(제목, 태그, 링크)만 수집하며, 게시글 본문을 복제하거나 재배포하지 않습니다.

## 라이선스

MIT
