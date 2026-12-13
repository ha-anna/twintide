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

// top posts
export const TOP_POSTS_LIMIT = 5;

// navigation
export const NAV_ITEMS = [
    { to: '/', label: '개요' },
    { to: '/tags', label: '태그' },
];

// date ranges
export const RANGE_OPTIONS = [
    { days: 1, label: '1일' },
    { days: 3, label: '3일' },
    { days: 5, label: '5일' },
    { days: 7, label: '7일' },
];
export const DEFAULT_RANGE_DAYS = 7;
