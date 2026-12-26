import { useParams, Link } from 'react-router-dom';
import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { SOURCES, STALE_NOTE } from '../config.js';
import { statsRequest, dailyRequest } from '../api.js';
import { useApi } from '../hooks/useApi.js';
import { getKind } from '../utils/tags.js';
import { formatRange } from '../utils/week.js';
import { STAR_VIEWBOX, starPoints } from '../utils/shapes.js';
import StatusMessage from '../components/StatusMessage.jsx';
import './TagDetail.css';

const KIND_LABELS = { shared: '공통 태그', velog: 'velog만', devto: 'dev.to만' };
const BURST = starPoints(12, 58, 40);

export default function TagDetail({ range }) {
    const { tag } = useParams();
    const {
        data: statsData,
        error: statsError,
        stale: statsStale,
    } = useApi(statsRequest(range.start, range.end));
    const { data: dailyData } = useApi(dailyRequest(range.start, range.end));

    const error = statsError;
    if (error && !statsData) return <StatusMessage type="error" message={error} />;
    if (!statsData) return <StatusMessage type="loading" />;

    const tagData = statsData.tags.find((t) => t.tag === tag);
    if (!tagData) {
        return (
            <section className="tag-detail">
                <Link to="/tags" className="tag-detail__back">
                    ← 태그 목록
                </Link>
                <p className="muted">태그 &ldquo;{tag}&rdquo;을(를) 찾을 수 없습니다.</p>
            </section>
        );
    }

    const kind = getKind(tagData);
    const dailyTag = dailyData?.tags?.find((t) => t.tag === tag);
    const chartData =
        dailyTag?.daily?.map((d) => ({
            ...d,
            date: d.date.slice(5).replace('-', '/'),
        })) ?? [];

    const ranks = {};
    for (const source of Object.keys(SOURCES)) {
        const sorted = [...statsData.tags].sort((a, b) => b[source] - a[source]);
        const idx = sorted.findIndex((t) => t.tag === tag);
        ranks[source] = idx >= 0 ? idx + 1 : null;
    }

    // find top posts that have this tag
    const tagPosts = {};
    for (const source of Object.keys(SOURCES)) {
        const posts = statsData.topPosts?.[source] ?? [];
        tagPosts[source] = posts.filter((p) => (p.tags ?? []).includes(tag)).slice(0, 5);
    }

    return (
        <>
            {error && <StatusMessage type="error" message={`${error} · ${STALE_NOTE}`} />}
            <div className={statsStale ? 'is-reloading' : ''}>
                <section className="tag-detail">
                    <Link to="/tags" className="tag-detail__back">
                        ← 태그 목록
                    </Link>

                    <div className="tag-detail__hero">
                        <div>
                            <span className="tag-detail__eyebrow">
                                {formatRange(statsData.start, statsData.end)}
                            </span>
                            <h1 className="tag-detail__title">{tag}</h1>
                            <p className="tag-detail__desc">
                                {kind === 'shared'
                                    ? '두 커뮤니티 모두에서 많이 쓰이는 태그.'
                                    : kind === 'velog'
                                      ? 'velog에서 주로 쓰이는 태그.'
                                      : 'dev.to에서 주로 쓰이는 태그.'}
                                {tagData.velog > tagData.devto
                                    ? ' velog에서 더 자주 등장합니다.'
                                    : tagData.devto > tagData.velog
                                      ? ' dev.to에서 조금 더 자주 등장합니다.'
                                      : ' 양쪽에서 비슷하게 쓰입니다.'}
                            </p>
                        </div>
                        <svg
                            className="tag-detail__star"
                            viewBox={`0 0 ${STAR_VIEWBOX} ${STAR_VIEWBOX}`}
                            aria-hidden="true"
                        >
                            <polygon points={BURST} />
                        </svg>
                        <span className={`tag-detail__badge tag-detail__badge--${kind}`}>
                            {KIND_LABELS[kind]}
                        </span>
                    </div>

                    <div className="tag-detail__cards">
                        <div className="card tag-detail__card tag-detail__card--split">
                            {Object.entries(SOURCES).map(([key, source]) => (
                                <div
                                    key={key}
                                    className="tag-detail__half"
                                    style={{ background: source.color, color: source.textColor }}
                                >
                                    <span>{source.label}</span>
                                    <span className="tag-detail__pct">{tagData[key]}%</span>
                                </div>
                            ))}
                            <div className="tag-detail__card-label">글 비율</div>
                        </div>

                        <div className="card tag-detail__card">
                            <div className="tag-detail__card-title">태그 순위</div>
                            <div className="tag-detail__ranks">
                                {Object.entries(SOURCES).map(([key, source]) => (
                                    <div key={key} className="tag-detail__rank">
                                        <span className={`tag-detail__rank-num text-${key}`}>
                                            #{ranks[key] ?? '–'}
                                        </span>
                                        <span className={`tag-detail__rank-label text-${key}`}>
                                            {source.label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="card tag-detail__card tag-detail__card--dark">
                            <div className="tag-detail__card-title">글 수</div>
                            <div className="tag-detail__ranks">
                                {Object.entries(SOURCES).map(([key]) => (
                                    <div key={key} className="tag-detail__rank">
                                        <span className="tag-detail__rank-num">
                                            {tagData.counts?.[key] ?? 0}
                                        </span>
                                        <span className="tag-detail__rank-label--muted">
                                            {SOURCES[key].label}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {chartData.length >= 2 && (
                        <div className="card tag-detail__chart-card">
                            <div className="tag-detail__chart-header">
                                <div>
                                    <h2 className="tag-detail__section-title">일별 추이</h2>
                                    <span className="tag-detail__chart-note">
                                        그날 트렌딩 글 중 {tag} 비율
                                    </span>
                                </div>
                                <div className="tag-detail__legend">
                                    {Object.entries(SOURCES).map(([key, source]) => (
                                        <span key={key} className="tag-detail__legend-item">
                                            <span
                                                className="tag-detail__legend-line"
                                                style={{ background: source.color }}
                                            />
                                            {source.label}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div className="tag-detail__chart">
                                <ResponsiveContainer width="100%" height={260}>
                                    <LineChart data={chartData}>
                                        <CartesianGrid vertical={false} stroke="#e5e1da" />
                                        <XAxis dataKey="date" axisLine={false} tickLine={false} />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tickFormatter={(v) => `${v}%`}
                                        />
                                        <Tooltip formatter={(v) => `${v}%`} />
                                        {Object.entries(SOURCES).map(([key, source]) => (
                                            <Line
                                                key={key}
                                                dataKey={key}
                                                name={source.label}
                                                type="linear"
                                                stroke={source.color}
                                                strokeWidth={3}
                                                dot={{
                                                    r: 5,
                                                    fill: '#fff',
                                                    strokeWidth: 3,
                                                }}
                                            />
                                        ))}
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {Object.entries(SOURCES).some(([key]) => tagPosts[key].length > 0) && (
                        <div className="tag-detail__posts-grid">
                            {Object.entries(SOURCES).map(([key, source]) => (
                                <div key={key} className="card tag-detail__posts-card">
                                    <h2 className="tag-detail__section-title">
                                        <span
                                            className="tag-detail__source-dot"
                                            style={{ background: source.color }}
                                        />
                                        {source.label}에서 {tag} 인기 글
                                    </h2>
                                    {tagPosts[key].length === 0 ? (
                                        <p className="muted">해당 태그의 인기 글이 없습니다.</p>
                                    ) : (
                                        tagPosts[key].map((post, i) => (
                                            <div key={post.url} className="tag-detail__post">
                                                <span
                                                    className={`tag-detail__post-rank text-${key}`}
                                                >
                                                    {String(i + 1).padStart(2, '0')}
                                                </span>
                                                <div className="tag-detail__post-info">
                                                    <a
                                                        href={post.url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="tag-detail__post-title"
                                                    >
                                                        {post.title}
                                                    </a>
                                                    <span className="tag-detail__post-meta">
                                                        @{post.author} ·{' '}
                                                        {(post.tags ?? []).slice(0, 2).join(', ')}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
