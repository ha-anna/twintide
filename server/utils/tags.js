// variant → shared name
const TAG_ALIASES = {
    // korean → english
    리액트: 'react',
    자바스크립트: 'javascript',
    타입스크립트: 'typescript',
    파이썬: 'python',
    자바: 'java',
    스프링: 'spring',
    스프링부트: 'spring-boot',
    알고리즘: 'algorithm',
    인공지능: 'ai',
    도커: 'docker',
    쿠버네티스: 'kubernetes',
    데이터베이스: 'database',
    프론트엔드: 'frontend',
    백엔드: 'backend',
    오픈소스: 'opensource',
    커리어: 'career',

    // english spelling variants
    reactjs: 'react',
    'react.js': 'react',
    js: 'javascript',
    ts: 'typescript',
    'next.js': 'nextjs',
    'node.js': 'nodejs',
    node: 'nodejs',
    algorithms: 'algorithm',
    springboot: 'spring-boot',
    'spring boot': 'spring-boot',
    'open-source': 'opensource',
    'front-end': 'frontend',
    'back-end': 'backend',
};

export function normalizeTags(tags) {
    const result = tags
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
        .map((tag) => TAG_ALIASES[tag] || tag);

    return [...new Set(result)];
}
