import { SOURCES, TOP_POST_TAGS } from '../config.js';
import './TopPosts.css';

// 1 -> "01"
const RANK_DIGITS = 2;
const formatRank = (index) => String(index + 1).padStart(RANK_DIGITS, '0');

export default function TopPosts({ topPosts = {} }) {
    return (
        <section className="split-grid">
            {Object.keys(SOURCES).map((source) => {
                const posts = (topPosts[source] ?? []).slice(0, 5);

                return (
                    <div className="card top-posts" key={source}>
                        <h2 className="top-posts__title">
                            <span
                                className="top-posts__dot"
                                style={{ background: SOURCES[source].color }}
                            />
                            {SOURCES[source].label} 인기 글
                        </h2>

                        {posts.length === 0 ? (
                            <p className="muted">아직 데이터가 부족해요</p>
                        ) : (
                            <ol className="top-posts__list">
                                {posts.map((post, index) => (
                                    <li className="top-posts__item" key={post.url}>
                                        <span className={`top-posts__rank text-${source}`}>
                                            {formatRank(index)}
                                        </span>
                                        <div>
                                            <a
                                                className="top-posts__link"
                                                href={post.url}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                {post.title}
                                            </a>
                                            <p className="top-posts__meta">
                                                @{post.author} ·{' '}
                                                {(post.tags ?? [])
                                                    .slice(0, TOP_POST_TAGS)
                                                    .join(', ')}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </div>
                );
            })}
        </section>
    );
}
