// sites we compare
export const SOURCES = ['velog', 'devto'];

// crawler
export const MAX_POSTS = 100;
export const CRAWL_DELAY_MS = 2000;
export const SCROLL_DELAY_MS = 1500;
export const MAX_SCROLLS = 10;
export const USER_AGENT =
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// api
export const TOP_TAGS_LIMIT = 20;

// logging
export const REQUEST_LOG_FORMAT = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';
export const LOG_EACH_POST = true;

// date ranges
export const MAX_RANGE_DAYS = 31;
export const DEFAULT_RANGE_DAYS = 7;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;

// tag report
export const TAG_REPORT_DAYS = 30;
export const TAG_REPORT_MIN_COUNT = 2;

// dev.to tags that mark a post type, not a topic
export const IGNORED_TAGS = ['discuss', 'showdev', 'watercooler', 'devchallenge'];
// contest tags like sentrychallenge, presagechallenge (any tag ending in "challenge")
export const IGNORED_TAG_PATTERN = /challenge$/;

// overview sections
export const TOP_POSTS_LIMIT = 50;
export const SIDE_TAGS_LIMIT = 6;

// same as MIN_TAG_POSTS in client/src/config.js
export const MIN_TAG_POSTS = 2;
