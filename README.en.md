# twintide

[한국어](README.md) | **English**

A web service that compares what Korean developers (velog) and global developers (dev.to) are writing about, through side-by-side tag trends.

> Final project for CSE4177 Internet Programming and Applications at Sogang University (Fall 2026)

## Features (planned)

- **Tag share comparison**: the share of this week's trending posts that use each tag, on velog and on dev.to
- **Rising tags**: tags whose share grew the most since last week
- **Community-specific tags**: tags common in one community and rare in the other (e.g. 회고, 코딩테스트 / webdev, career)
- **Tag detail**: weekly trend and top posts for each tag

## Data collection

| Source | Method                                                | Notes                                                  |
| ------ | ----------------------------------------------------- | ------------------------------------------------------ |
| velog  | Trending list and post pages collected with Puppeteer | No restrictions in robots.txt. Requests are spaced out |
| dev.to | Official Forem API (`/api/articles`)                  | Public API                                             |

- Only the title, author, date, tags and original link are stored. **Post bodies are not stored.**
- Every post links back to the original.
- Collection runs once a day on a fixed schedule.

## How it works

1. **Collect**: a scheduled GitHub Actions workflow runs the velog crawler and the dev.to API collector
2. **Process**: tags are normalized (casing, spelling variants) and saved to MongoDB
3. **Query**: the React client sends Ajax (JSON) requests to the server
4. **Search**: the Express API aggregates tag statistics from MongoDB
5. **Display**: results are shown in React as charts and lists

## Tech stack

| Area       | Technology                                                        |
| ---------- | ----------------------------------------------------------------- |
| Frontend   | React (Vite)                                                      |
| Backend    | Node.js, Express (also serves the React build)                    |
| Database   | MongoDB Atlas, Mongoose                                           |
| Collection | Puppeteer (velog), fetch (dev.to API), GitHub Actions (scheduled) |
| Deployment | Render (one Web Service)                                          |

## Folder structure (planned)

```
twintide/
├── .github/
│   └── workflows/   # scheduled collection (GitHub Actions)
├── client/          # React frontend
└── server/
    ├── crawler/     # velog crawler, dev.to API collector
    ├── models/      # Mongoose models
    ├── routes/      # Express API
    └── utils/       # util scripts
```

## Docs

| Document                              | Contents                                                                              |
| ------------------------------------- | ------------------------------------------------------------------------------------- |
| [Design guide](docs/design/README.md) | Colors, typography, logo, icons ([design process](docs/design/design-process.eng.md)) |

## Getting started

Coming soon.

## Demo

- Demo URL: coming soon
- Demo video: coming soon

## Data and copyright

Each post belongs to its author. This project collects only metadata (title, tags, links and similar) for trend analysis and does not copy or redistribute post content.

## License

MIT
