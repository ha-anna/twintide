// api
export const API_BASE = '/api';

// sites we compare
export const SOURCES = {
    velog: { label: 'velog', region: '한국', color: 'var(--cobalt)', textColor: '#fff' },
    devto: { label: 'dev.to', region: '해외', color: 'var(--bonbon)', textColor: 'var(--ink)' },
};

// tag comparison
export const VISIBLE_TAGS = 10;
export const SORT_OPTIONS = [
    { id: 'gap', label: '차이 큰 순' },
    { id: 'velog', label: 'velog 순' },
    { id: 'devto', label: 'dev.to 순' },
];
export const DEFAULT_SORT = 'gap';

// navigation
export const NAV_ITEMS = [
    { to: '/', label: '개요' },
    { to: '/tags', label: '태그' },
    { to: '/about', label: '데이터 소개' },
];

// date ranges
export const RANGE_PRESETS = [
    { days: 1, label: '1일' },
    { days: 3, label: '3일' },
    { days: 5, label: '5일' },
    { days: 7, label: '7일' },
];
export const MAX_RANGE_DAYS = 31;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const DEFAULT_RANGE_DAYS = 7;

// tag list
export const TAG_FILTERS = [
    { id: 'all', label: '전체' },
    { id: 'shared', label: '공통' },
    { id: 'velog', label: 'velog만' },
    { id: 'devto', label: 'dev.to만' },
];
export const DEFAULT_TAG_FILTER = 'all';
export const TAG_PAGE_SIZE = 30;
export const TAG_SEPARATORS = /[\s\-_.]/g;

// same as MIN_TAG_POSTS in server/config.js
export const MIN_TAG_POSTS = 2;

// loading
export const LOADING_DELAY_MS = 300;

// top posts
export const TOP_POST_TAGS = 2; // tags shown under each post title

// shown with an error when the page still shows another range's data
export const STALE_NOTE = '이전에 불러온 기간의 데이터를 보여주고 있어요';
