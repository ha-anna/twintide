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

    // concepts
    알고리즘: 'algorithms',
    인공지능: 'ai',
    ai코딩: 'ai',
    데이터베이스: 'database',
    프론트엔드: 'frontend',
    백엔드: 'backend',
    풀스택: 'fullstack',
    블록체인: 'blockchain',
    트러블슈팅: 'troubleshooting',
    에러핸들링: 'errorhandling',
    모나드: 'monad',
    동시성: 'concurrency',
    낙관적락: 'optimisticlocking',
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

    // community and career
    오픈소스: 'opensource',
    오픈소스첫기여: 'opensource',
    컨트리뷰터: 'opensource',
    기여: 'opensource',
    코드리뷰: 'codereview',
    ai코드리뷰: 'codereview',
    커리어: 'career',
    포트폴리오: 'portfolio',
    사이드프로젝트: 'sideprojects',
    개발기록: 'devjournal',
    창업: 'startup',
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
    '개발자',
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
        .map((key) => TAG_ALIASES[key] || key);

    // a post tagged both "react" and "리액트" counts once
    return [...new Set(result)];
}
