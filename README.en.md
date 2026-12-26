![twintide: velog vs dev.to tag trends](docs/design/assets/banner.png)

# twintide

[한국어](README.md) | **English**

A web service that compares what Korean developers (velog) and international developers (dev.to) are currently writing about by analyzing and comparing tags from trending posts side by side.

> Sogang University · CSE4177 Internet Programming and Applications (Fall 2026) · Final Project

## Demo

- Live demo: [twintide.vercel.app](https://twintide.vercel.app/)
- Demo video: [YouTube](https://youtu.be/1F30MJU3Vj4)

![Overview page](docs/design/assets/twintide-full-page.png)

## Key Features

- **Date range selection**: Choose between the last 1, 3, 5, or 7 days, or pick a custom date range (up to 31 days) using the calendar picker. The selected range applies across all pages.
- **Summary cards**: Number of collected posts, shared tags, largest difference, and top tag per platform.
- **Tag share comparison**: Compare tags used by both communities across velog and dev.to, with sorting by largest difference or individual platform.
- **Trending tags**: Tags whose share grew the most during the selected period, with sparkline charts showing daily trends.
- **Community-specific tags**: Discover tags predominantly used by one community (e.g., 회고, 코딩테스트 / webdev, career).
- **Popular posts**: View top trending posts from each platform with links to the original articles.
- **Tag directory**: Search and filter all tags within the selected period by shared, velog-only, or dev.to-only tags.
- **Tag detail**: Click any tag to view its share, rank, post count, daily trend chart, and popular posts at a glance.
- **About the data**: Explanation of data collection and calculation methods.

## Data Collection

| Source | Method                                                                                                                                                                                                                | Notes                                             |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| velog  | Collects the daily trending list (`/trending/day`) using Puppeteer (with puppeteer-extra-plugin-stealth) and extracts tags from individual post pages. Falls back to Puppeteer scroll when the GraphQL API is blocked | No public API; pages are rendered with JavaScript |
| dev.to | Official Forem API (`/api/articles?top=1`, popular posts from the past day)                                                                                                                                           | Uses a public API                                 |

- Only post titles, authors, tags, and original URLs are stored. **Article content is not stored.**
- Requests are spaced out, and the User-Agent identifies a standard browser.
- Data is collected twice daily (08:00 and 21:00 KST). Since GitHub's scheduled workflows (cron) do not trigger reliably, an external scheduler ([cron-job.org](https://cron-job.org)) triggers the workflow through the GitHub API (`workflow_dispatch`). A local macOS `launchd` scheduler serves as a fallback when velog blocks requests from cloud server IPs.
- Both platforms provide **daily** trending lists. Therefore, "last N days" refers to posts that appeared in the trending lists during that period.

### Tag Normalization

velog primarily uses Korean tags (`리액트`), while dev.to primarily uses English tags (`react`), making direct comparison difficult. To address this, tags are normalized during data collection.

1. Remove differences in capitalization, whitespace, and characters such as `-`, `_`, and `.` (`Next.js` → `nextjs`).
2. Translate Korean tags into English (`리액트` → `react`).
3. Merge synonymous tags into a single canonical tag (`reactjs` → `react`, `회고록` → `회고`).
4. Exclude tags that describe post formats or events rather than topics (e.g., `discuss`, `showdev`, and tags ending in `challenge`, such as `sentrychallenge`).

Original tags (`rawTags`) are also preserved so that existing data can be reprocessed whenever the tag dictionary changes, without collecting the posts again.

### Tag Share Calculation

Tag share = the percentage of collected posts within the selected period that contain a given tag, calculated separately for each platform.

- Percentages are used instead of raw counts because the number of collected posts differs between the two platforms.
- A post is counted only once, even if it appears in the trending list on multiple days.
- Posts without tags (or containing only excluded tags, such as `discuss`) are excluded from the calculation.
- A tag must appear in at least two posts on a platform to be considered present on that platform. This criterion is used to classify tags as shared, velog-only, or dev.to-only.

## System Architecture

```
cron-job.org / launchd (twice daily)
  ├─ GitHub Actions (workflow_dispatch)
  └─ Local fallback
       └─ Crawler ── velog (Puppeteer + Stealth), dev.to (API)
                       ↓ Tag normalization
                   MongoDB Atlas
                       ↓ Aggregation
                   Express API ── /api/stats, /api/tags, /api/daily
                       ↓ JSON
                   React frontend
```

The data collection layer (crawler) and the serving layer (API) share only the database and do not communicate directly with each other.

## Tech Stack

| Category        | Technology                                                           | Rationale                                                     |
| --------------- | -------------------------------------------------------------------- | ------------------------------------------------------------- |
| Frontend        | React 19, Vite, React Router 7, Recharts                             | Course MERN stack, fast development, charts for trend data    |
| Backend         | Node.js 22, Express 5, morgan                                        | Course MERN stack and straightforward REST API implementation |
| Database        | MongoDB Atlas, Mongoose 9                                            | Well suited for storing tag arrays and performing aggregation |
| Data collection | Puppeteer 26 (puppeteer-extra-plugin-stealth), fetch, GitHub Actions | Scheduled execution without a dedicated server                |
| Deployment      | Vercel (separate client and server deployments)                      | Free and straightforward deployment setup                     |

## Design Decisions

- **Separation of data collection and serving**: The crawler and API share only the database, allowing one component to continue operating if the other encounters an issue.
- **Deduplicated storage**: Upserts based on `{url, week}` ensure that each post is stored only once per week, even when data is collected twice daily. Statistics additionally deduplicate posts by URL.
- **Preservation of original tags**: Existing posts can be reprocessed after updating the tag dictionary without collecting them again.
- **Source-level fault isolation**: Data from dev.to is still saved even if velog collection fails.
- **Centralized configuration**: Both the server and client maintain their own `config.js` files.
- **Secret management**: The database connection URI is stored only in `.env` and GitHub/Vercel secrets.

## Project Structure

```
twintide/
├── .github/workflows/   # Scheduled data collection
├── client/              # React frontend
│   └── src/
│       ├── components/  # UI components
│       ├── hooks/       # Data fetching (useApi)
│       ├── pages/       # Overview, tags, tag detail, about the data, 404
│       └── utils/
├── server/
│   ├── crawler/         # velog and dev.to collection and storage
│   ├── models/          # Mongoose models
│   ├── routes/          # Express API
│   ├── scripts/         # Tag reprocessing and tag reports
│   └── utils/           # Tag dictionary and statistical calculations
└── docs/                # Design documentation
```

## API

| Endpoint                           | Description                                                              |
| ---------------------------------- | ------------------------------------------------------------------------ |
| `GET /api/stats?start=...&end=...` | Summary metrics, top 20 tags, community-specific tags, and popular posts |
| `GET /api/tags?start=...&end=...`  | All tags within the selected period                                      |
| `GET /api/daily?start=...&end=...` | Per-day tag share breakdown for trend analysis                           |

The `start` and `end` parameters accept dates in `YYYY-MM-DD` format. The range must not exceed 31 days. A legacy `?days=N` parameter is also supported for backward compatibility.

```json
{
    "start": "2026-12-18T00:00:00.000Z",
    "end": "2026-12-25T23:59:59.999Z",
    "updatedAt": "2026-12-25T09:18:10.000Z",
    "dataStart": "2026-12-12T08:01:15.343Z",
    "totals": { "velog": 227, "devto": 1024 },
    "tags": [
        {
            "tag": "ai",
            "velog": 12.9,
            "devto": 52.9,
            "counts": { "velog": 28, "devto": 522 }
        }
    ],
    "sideTags": { "velog": [], "devto": [] },
    "topPosts": { "velog": [], "devto": [] }
}
```

`velog` and `devto` represent tag shares (%), while `counts` contains the corresponding post counts. `dataStart` indicates the earliest data point available.

## Getting Started

Node.js 22 or later and MongoDB are required (the free MongoDB Atlas tier is sufficient).

**Server**

```bash
cd server
npm install
cp .env.example .env   # Set MONGODB_URI
npm run crawl          # Perform initial data collection
npm run dev            # http://localhost:3000
```

**Client** (in a separate terminal)

```bash
cd client
npm install
npm run dev            # http://localhost:5173
```

During development, Vite proxies `/api` requests to the server running on port 3000.

### Server Scripts

| Command               | Description                                                          |
| --------------------- | -------------------------------------------------------------------- |
| `npm run crawl`       | Collect posts from velog and dev.to                                  |
| `npm run tag-report`  | List Korean tags that are not yet included in the tag dictionary     |
| `npm run renormalize` | Reapply the updated tag dictionary to all stored posts               |
| `npm run backfill`    | Populate the `lastSeenAt` field for older posts (one-time execution) |

## Documentation

| Document                              | Description                                                                              |
| ------------------------------------- | ---------------------------------------------------------------------------------------- |
| [Design Guide](docs/design/README.md) | Colors, typography, logo, and icons ([Design Process](docs/design/design-process.ko.md)) |

## Limitations

- **Short data collection period**: Data collection began in December 2026, so the dataset is relatively small and does not yet support long-term trend analysis.
- **Trending posts only**: The analysis focuses on popular posts rather than all published articles. Therefore, the results are not representative of either community as a whole.
- **Manually maintained tag dictionary**: New Korean tags must be identified using `npm run tag-report` and manually added to the dictionary.
- **Dependence on velog's page structure**: Changes to velog's page structure may require updates to the crawler.
- **Cloud IP blocking**: velog blocks requests from certain cloud server IPs (such as GitHub Actions), so the crawler may need to run locally as a fallback.
- **Differences in tagging practices**: dev.to allows a maximum of four tags per post, while many velog posts have no tags. These differences limit the extent to which tag shares can be compared under equivalent conditions.

## AI Usage

- **Tools used**: Claude Code (Claude Opus)
- **AI-assisted tasks**: Code review, debugging assistance, tag dictionary suggestions, README drafting, commit message organization, CSS troubleshooting, architecture guidance
- **Independently completed tasks**: Project planning, visual design, all code writing, feature implementation, deployment configuration, testing, final decision-making
- **Verification methods**: Manual browser testing, API response comparison (`curl`), ESLint and Prettier checks, Vite build verification

## Data and Copyright

Copyright for individual posts remains with their respective authors. This project collects only metadata (titles, tags, and URLs) for trend analysis and does not reproduce or redistribute article content.

## License

MIT
