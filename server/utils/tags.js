// characters removed from every tag before matching:
// spaces, hyphens, underscores, dots → "spring-boot" = "spring boot" = "springboot"
const SEPARATORS = /[\s\-_.]/g;

// some writers put several tags in one field: "skala,스칼라,skax"
const TAG_LIST_SPLITTER = ',';

// 1. translate: same topic, korean → english (dev.to style)
const TRANSLATIONS = {
    // languages and frameworks
    리액트: 'react',
    자바스크립트: 'javascript',
    타입스크립트: 'typescript',
    파이썬: 'python',
    자바: 'java',
    스프링: 'spring',
    스프링부트: 'springboot',
    도커: 'docker',
    쿠버네티스: 'kubernetes',
    코틀린: 'kotlin',

    // concepts
    알고리즘: 'algorithms',
    인공지능: 'ai',
    ai코딩: 'ai',
    시니어ai: 'ai',
    데이터베이스: 'database',
    프론트엔드: 'frontend',
    백엔드: 'backend',
    풀스택: 'fullstack',
    블록체인: 'blockchain',
    트러블슈팅: 'troubleshooting',
    에러핸들링: 'errorhandling',
    모나드: 'monad',
    동시성: 'concurrency',
    동시성제어: 'concurrency',
    낙관적락: 'optimisticlocking',
    비관적락: 'pessimisticlocking',
    분산시스템: 'distributedsystems',
    함수형프로그램: 'functionalprogramming',
    헥사고날아키텍처: 'hexagonalarchitecture',
    이벤트드리븐: 'eventdriven',
    전략패턴: 'designpatterns',
    커서페이징: 'pagination',
    정규표현식: 'regex',
    크롤링: 'webscraping',
    영상분석: 'computervision',
    해킹: 'hacking',
    트랜잭션: 'transaction',
    네트워크: 'network',
    딥러닝: 'deeplearning',
    클라우드: 'cloud',
    모니터링: 'monitoring',
    운영체제: 'os',
    테스트: 'testing',
    성능테스트: 'testing',
    회귀테스트: 'testing',
    데이터엔지니어링: 'dataengineering',
    에이전트: 'agent',
    ai에이전트: 'aiagent',
    프로그래밍: 'programming',
    설계: 'architecture',
    클린코드: 'cleancode',
    터미널: 'terminal',
    벤치마크: 'benchmark',
    인덱스: 'index',
    임베디드: 'embedded',
    서버: 'server',
    인증: 'auth',
    머신러닝: 'machinelearning',
    데이터분석: 'dataanalysis',
    자료구조: 'datastructure',
    이벤트루프: 'eventloop',
    웹개발: 'webdev',
    캐싱: 'caching',
    브라우저: 'browser',
    인프라: 'infrastructure',
    리팩토링: 'refactoring',
    생산성: 'productivity',
    결제: 'payment',
    접근성: 'accessibility',
    성능최적화: 'performance',
    코드품질: 'codequality',
    보안: 'security',
    앱개발: 'appdev',
    게임개발: 'gamedev',
    바이브코딩: 'vibecoding',
    서킷브레이커: 'circuitbreaker',
    메시지큐: 'messagequeue',
    멱등성: 'idempotency',
    이더리움: 'ethereum',

    // community and career
    오픈소스: 'opensource',
    오픈소스첫기여: 'opensource',
    컨트리뷰터: 'opensource',
    기여: 'opensource',
    코드리뷰: 'codereview',
    ai코드리뷰: 'codereview',
    커리어: 'career',
    이직: 'career',
    멘토링: 'career',
    포트폴리오: 'portfolio',
    사이드프로젝트: 'sideproject',
    개발기록: 'devjournal',
    창업: 'startup',
    부트캠프: 'bootcamp',
    면접: 'interview',
    면접대비: 'interview',
    기술면접: 'interview',
    협업: 'collaboration',

    개인프로젝트: 'sideproject',
    토이프로젝트: 'sideproject',
    자격증: 'certification',
    장애대응: 'incidentresponse',
    공모전: 'hackathon',
    인턴: 'internship',
    웹서버: 'webserver',
    가상환경: 'virtualenv',
    개발환경: 'devenv',
    소프트웨어설계: 'softwaredesign',
    예외처리: 'errorhandling',
    권한관리: 'authorization',
    c언어: 'c',
    한국어: 'korean',
    코딩: 'coding',
    백엔드개발: 'backend',
    성능: 'performance',
    채팅: 'chat',
    정적코드분석: 'staticanalysis',
    개발자취업: 'career',
    서비스기획: 'productmanagement',
    스터디: 'study',
    기초: 'basics',
    실습: 'practice',
    반도체: 'semiconductor',
    데이터정합성: 'dataintegrity',
    데드락: 'deadlock',
    코드최적화: 'optimization',
    코테: 'codingtest',
    코테연습: 'codingtest',
    백준: 'codingtest',
    프로그래머스: 'codingtest',
    손코딩: 'codingtest',
    로컬llm: 'llm',
    회고: 'retrospective',
    개발자: 'developer',
};

// 2. merge: english spelling variants → one name
const ENGLISH_VARIANTS = {
    reactjs: 'react',
    js: 'javascript',
    ts: 'typescript',
    node: 'nodejs',
    algorithm: 'algorithms',
};

// 3. merge: korean-only topics with several spellings → one korean tag
const KOREAN_MERGES = {
    영어표현: '개발자영어',
    기술영어: '개발자영어',
    it영어: '개발자영어',
    공학영어: '개발자영어',
    비즈니스영어: '개발자영어',
    회고록: '회고',
    취준: '취업',
    단편소설: '소설',
    개발일지: '회고',
    프로젝트회고: '회고',
    '2026회고': '회고',
    파이썬문법: '파이썬',
    파이썬팁: '파이썬',
    파이썬심화: '파이썬',
    우테코: '우아한테크코스',
    '1인개발': '사이드프로젝트',
    코드잇: '코드잇스프린트',
};

// korean tags already reviewed and kept as korean on purpose
// (the tag report hides these so only new ones show up)
export const REVIEWED_KOREAN = [
    // korean dev culture: kept for the velog-only section
    '회고',
    '개발자영어',
    '코딩테스트',
    '취업',
    '자소서',
    '비전공자',
    '최종프로젝트',
    '비전공자ai취업',
    'ai엔지니어',
    '백엔드면접',
    'umc블로그챌린지',
    'it동아리',

    // too vague or not a tech topic
    '스칼라',
    '프로젝트',
    '개발',
    '기획',
    '분리',
    '대학생',
    '합격',
    '잡담',
    '기타',
    '소설',
    '신문읽기',
    '10년전오늘',

    // one-offs
    '막화장실',
    '2027년달력',
    '아이폰캘린더달력',
    '굿노트',
    '대구소마고',
];

const TAG_ALIASES = {
    ...TRANSLATIONS,
    ...ENGLISH_VARIANTS,
    ...KOREAN_MERGES,
};

// "Spring Boot" → "springboot", "리액트" → "react"
function toKey(tag) {
    return tag.trim().toLowerCase().replace(SEPARATORS, '');
}

export function normalizeTags(tags) {
    const result = tags
        .flatMap((tag) => tag.split(TAG_LIST_SPLITTER))
        .map(toKey)
        .filter(Boolean)
        .map((key) => KOREAN_MERGES[key] || key)
        .map((key) => TRANSLATIONS[key] || ENGLISH_VARIANTS[key] || key);

    return [...new Set(result)];
}
