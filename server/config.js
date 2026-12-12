// sites we compare
export const SOURCES = ['velog', 'devto'];

// crawler
export const MAX_POSTS = 40;
export const CRAWL_DELAY_MS = 2000;
export const USER_AGENT = 'twintide-student-project (CSE4177, Sogang University)';

// api
export const TOP_TAGS_LIMIT = 20;
export const DEFAULT_POSTS_LIMIT = 5;

// logging
export const REQUEST_LOG_FORMAT = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';
