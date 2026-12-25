import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { logger } from '../utils/logger.js';
import { findStoredPosts } from './stored.js';
import { MAX_POSTS, SCROLL_DELAY_MS, MAX_SCROLLS, USER_AGENT, CRAWL_DELAY_MS } from '../config.js';

const BASE_URL = 'https://velog.io';
const TRENDING_URL = BASE_URL + '/trending';

puppeteer.use(StealthPlugin());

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
    try {
        const res = await fetch('https://v3.velog.io/graphql', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: `query trendingPosts($input: TrendingPostsInput!) {
                    trendingPosts(input: $input) { url_slug user { username } }
                }`,
                variables: { input: { limit: MAX_POSTS, timeframe: 'day' } },
            }),
        });
        const { data } = await res.json();
        return data.trendingPosts.map((p) => `${BASE_URL}/@${p.user.username}/${p.url_slug}`);
    } catch (err) {
        logger.warn(
            `velog: GraphQL fetch failed (${err.message}), falling back to Puppeteer scroll`
        );
        await page.goto(TRENDING_URL, { waitUntil: 'networkidle2', timeout: 30000 });
        await sleep(3000); // give React time to render
        for (let i = 0; i < MAX_SCROLLS; i++) {
            await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
            await sleep(SCROLL_DELAY_MS);
        }
        return page.evaluate(() => {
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
        });
    }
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
