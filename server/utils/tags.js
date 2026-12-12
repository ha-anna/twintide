// variant → shared name.
// English keys are written squashed (see squash below), so 'spring boot',
// 'spring-boot' and 'springboot' all hit the same entry.
const TAG_ALIASES = {
    // korean → english
    리액트: 'react',
    자바스크립트: 'javascript',
    타입스크립트: 'typescript',
    파이썬: 'python',
    자바: 'java',
    코틀린: 'kotlin',
    플러터: 'flutter',
    스프링: 'spring',
    스프링부트: 'springboot',
    알고리즘: 'algorithm',
    인공지능: 'ai',
    머신러닝: 'machinelearning',
    딥러닝: 'deeplearning',
    도커: 'docker',
    쿠버네티스: 'kubernetes',
    리눅스: 'linux',
    안드로이드: 'android',
    깃: 'git',
    깃허브: 'github',
    데이터베이스: 'database',
    프론트엔드: 'frontend',
    백엔드: 'backend',
    웹개발: 'webdev',
    오픈소스: 'opensource',
    커리어: 'career',
    보안: 'security',
    사이버보안: 'cybersecurity',
    동시성: 'concurrency',
    캐시: 'caching',
    최적화: 'optimization',
    테스트: 'testing',
    리팩토링: 'refactoring',
    클린코드: 'cleancode',
    코드리뷰: 'codereview',
    아키텍처: 'architecture',
    생산성: 'productivity',
    드림핵: 'dreamhack',
    컨트리뷰터: 'contributor',

    // korean spelling variants
    회고록: '회고',

    // english variants (squashed keys)
    reactjs: 'react',
    js: 'javascript',
    ts: 'typescript',
    node: 'nodejs',
    golang: 'go',
    k8s: 'kubernetes',
    ml: 'machinelearning',
    llms: 'llm',
    algorithms: 'algorithm',
    springframework: 'spring',
    awsreinvent: 'reinvent',

    // symbols that squash would mangle, matched before squashing
    'c++': 'cpp',
    'c#': 'csharp',
    '.net': 'dotnet',
    're:invent': 'reinvent',
};

// dev.to tags are only lowercase letters and digits ('springboot',
// 'machinelearning'), so plain English tags are squashed into that shape
// to line up with them. Korean tags keep their spaces.
const PLAIN_ENGLISH = /^[a-z0-9 ._-]+$/;

function squash(tag) {
    return tag.replace(/[\s._-]/g, '');
}

function normalizeTag(tag) {
    const cleaned = tag.trim().toLowerCase().replace(/\s+/g, ' ');
    if (TAG_ALIASES[cleaned]) return TAG_ALIASES[cleaned];

    const key = PLAIN_ENGLISH.test(cleaned) ? squash(cleaned) : cleaned;
    return TAG_ALIASES[key] || key;
}

export function normalizeTags(tags) {
    const result = tags
        // some velog authors type every tag into one box: "a, b, c"
        .flatMap((tag) => tag.split(','))
        .map(normalizeTag)
        .filter(Boolean);

    return [...new Set(result)];
}
