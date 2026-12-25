import puppeteer from 'puppeteer';
import { logger } from '../utils/logger.js';
import { findStoredPosts } from './stored.js';
import { MAX_POSTS, SCROLL_DELAY_MS, MAX_SCROLLS, USER_AGENT, CRAWL_DELAY_MS } from '../config.js';

const BASE_URL = 'https://velog.io';
const TRENDING_URL = BASE_URL + '/trending/day';

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function findPostLinks() {
    // /@username/post-title
    const POST_LINK = /^\/@[^/]+\/[^/?#]+$/;
    const NOT_POSTS = ['posts', 'series', 'about', 'followers', 'followings'];

    const result = [];
    const anchors = document.querySelectorAll('a');

    for (const a of anchors) {
        const path = new URL(a.href).pathname;
        if (!POST_LINK.test(path)) continue;

        const slug = path.split('/')[2];
        if (NOT_POSTS.includes(slug)) continue;

        result.push(a.href);
    }
    return result;
}

async function getPostLinks(page) {
    // try fetch first (faster, no browser needed)
    try {
        const res = await fetch(TRENDING_URL, {
            headers: {
                'User-Agent': USER_AGENT,
                'Accept': 'text/html',
            },
        });
        const html = await res.text();

        const POST_LINK = /href="\/@([^/]+\/[^"]+)"/g;
        const NOT_POSTS = ['posts', 'series', 'about', 'followers', 'followings'];
        const urls = new Set();

        for (const [, path] of html.matchAll(POST_LINK)) {
            const slug = path.split('/')[1];
            if (NOT_POSTS.some((n) => decodeURIComponent(slug) === n)) continue;
            urls.add(BASE_URL + '/@' + path);
        }
        if (urls.size > 0) return [...urls];
    } catch {
        logger.info('velog: fetch failed, trying Puppeteer');
    }

    // fallback: Puppeteer with scrolling
    await page.goto(TRENDING_URL, { waitUntil: 'networkidle2' });

    let links = [];
    for (let i = 0; i < MAX_SCROLLS; i++) {
        links = [...new Set(await page.evaluate(findPostLinks))];
        if (links.length >= MAX_POSTS) break;

        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await sleep(SCROLL_DELAY_MS);
    }
    return links;
}

async function getPostInfo(page, url) {
    await page.goto(url, { waitUntil: 'domcontentloaded' });

    return page.evaluate(() => {
        const title = document.querySelector('h1')?.textContent.trim();
        const author = location.pathname.split('/')[1].replace('@', '');

        const tags = [];
        const tagLinks = document.querySelectorAll('a[href*="/tags/"]');
        for (const a of tagLinks) {
            tags.push(a.textContent.trim());
        }

        return { title, author, tags, url: decodeURI(location.href) };
    });
}

export async function crawlVelog() {
    const browser = await puppeteer.launch({
        headless: 'shell',
        args: process.env.CI ? ['--no-sandbox', '--disable-setuid-sandbox'] : [],
    });
    const page = await browser.newPage();
    await page.setUserAgent(USER_AGENT);

    const posts = [];
    try {
        const links = await getPostLinks(page);
        // same url form getPostInfo saves, so we can match stored posts
        const postLinks = links.slice(0, MAX_POSTS).map((link) => decodeURI(link));

        const stored = await findStoredPosts('velog', postLinks);
        logger.info(`velog: found ${postLinks.length} posts, ${stored.size} already saved before`);

        for (const [index, url] of postLinks.entries()) {
            const rank = index + 1;

            // known post: reuse what we saved, no need to open its page again
            const known = stored.get(url);
            if (known) {
                posts.push({ ...known, url, rank });
                continue;
            }

            const post = await getPostInfo(page, url);
            post.rank = rank;
            posts.push(post);
            logger.info(`velog: ${rank}/${postLinks.length} opened, ${post.tags.length} tags`);
            await sleep(CRAWL_DELAY_MS);
        }
    } finally {
        await browser.close();
    }
    return posts;
}
