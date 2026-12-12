# twintide

**한국어** | [English](README.en.md)

한국 개발자(velog)와 해외 개발자(dev.to)가 요즘 어떤 주제로 글을 쓰는지, 태그 트렌드로 나란히 비교하는 웹 서비스입니다.

> 서강대학교 CSE4177 인터넷 프로그래밍 및 응용 (2026년 2학기) 기말 프로젝트

## 주요 기능 (개발 예정)

- **태그 점유율 비교**: 이번 주 트렌딩 글에서 각 태그가 차지하는 비율을 velog와 dev.to로 나눠 비교
- **급상승 태그**: 지난주 대비 점유율이 크게 오른 태그
- **커뮤니티별 특징 태그**: 한쪽에서만 많이 쓰이는 태그 (예: 회고, 코딩테스트 / webdev, career)
- **태그 상세**: 태그별 주간 추이와 인기 글

## 데이터 수집 방식

| 출처   | 방식                                             | 비고                                          |
| ------ | ------------------------------------------------ | --------------------------------------------- |
| velog  | Puppeteer로 트렌딩 목록 수집, 게시글 페이지 파싱 | robots.txt상 제한 없음. 요청 사이에 간격을 둠 |
| dev.to | 공식 Forem API (`/api/articles`)                 | 공개 API 사용                                 |

- 제목, 작성자, 작성일, 태그, 원문 링크만 저장합니다. **본문은 저장하지 않습니다.**
- 모든 게시글은 원문으로 연결됩니다.
- 수집은 하루 1회, 정해진 시간에만 실행합니다.

## 동작 구조

1. **수집**: GitHub Actions 예약 실행으로 velog 크롤러와 dev.to API 수집기를 실행
2. **가공**: 태그 정규화(대소문자, 표기 통일) 후 MongoDB에 저장
3. **질의**: React 화면에서 Ajax(JSON)로 서버에 요청
4. **검색**: Express API가 MongoDB에서 태그 통계를 집계
5. **표시**: 결과를 React 화면에 차트와 목록으로 표시

## 기술 스택

| 구분     | 기술                                                              |
| -------- | ----------------------------------------------------------------- |
| Frontend | React (Vite)                                                      |
| Backend  | Node.js, Express (React 빌드 파일도 함께 제공)                    |
| Database | MongoDB Atlas, Mongoose                                           |
| 수집     | Puppeteer (velog), fetch (dev.to API), GitHub Actions (예약 실행) |
| 배포     | Render (Web Service 1개)                                          |

## 폴더 구조 (예정)

```
twintide/
├── .github/
│   └── workflows/   # 수집 예약 실행 (GitHub Actions)
├── client/          # React 프론트엔드
└── server/
    ├── crawler/     # velog crawler, dev.to API collector
    ├── models/      # Mongoose models
    ├── routes/      # Express API
    └── utils/       # util scripts
```

## 문서

| 문서                                   | 내용                                                                       |
| -------------------------------------- | -------------------------------------------------------------------------- |
| [디자인 가이드](docs/design/README.md) | 컬러, 서체, 로고, 아이콘 ([디자인 과정](docs/design/design-process.ko.md)) |

## 실행 방법

추후 작성 예정입니다.

## 데모

- 데모 URL: 추후 추가
- 시연 영상: 추후 추가

## 데이터 및 저작권

각 게시글의 저작권은 작성자에게 있습니다. 이 프로젝트는 트렌드 분석을 위해 메타데이터(제목, 태그, 링크 등)만 수집하며, 게시글 본문을 복제하거나 재배포하지 않습니다.

## 라이선스

MIT
