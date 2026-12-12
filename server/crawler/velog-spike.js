import puppeteer from 'puppeteer';

const BASE_URL = 'https://velog.io';
const TRENDING_URL = BASE_URL + '/trending/week';
const MAX_POSTS = 10;
const USER_AGENT = 'twintide-student-project (CSE4177, Sogang University)';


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
    await page.goto(TRENDING_URL, { waitUntil: 'networkidle2' });
    const links = await page.evaluate(findPostLinks);
    return [...new Set(links)];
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

async function main() {
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.setUserAgent({ userAgent: USER_AGENT });

    try {
        const links = await getPostLinks(page);
        console.log(`Found ${links.length} post links`);

        for (const url of links.slice(0, MAX_POSTS)) {
            const post = await getPostInfo(page, url);
            console.log(post);
            await sleep(2000);
        }

    } finally {
        await browser.close();
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});