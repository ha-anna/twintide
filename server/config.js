// sites we compare
export const SOURCES = ['velog', 'devto'];

// crawler
export const MAX_POSTS = 100;
export const CRAWL_DELAY_MS = 2000;
export const SCROLL_DELAY_MS = 1500;
export const MAX_SCROLLS = 10;
export const USER_AGENT = 'twintide-student-project (CSE4177, Sogang University)';

// api
export const TOP_TAGS_LIMIT = 20;
export const DEFAULT_POSTS_LIMIT = 5;

// logging
export const REQUEST_LOG_FORMAT = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';
export const LOG_EACH_POST = true;

// date ranges
export const RANGE_DAYS = [1, 3, 5, 7];
export const DEFAULT_RANGE_DAYS = 7;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;

// tag report
export const TAG_REPORT_DAYS = 30;
export const TAG_REPORT_MIN_COUNT = 2;
