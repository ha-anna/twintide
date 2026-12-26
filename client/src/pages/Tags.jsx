import { useState } from 'react';
import { Link } from 'react-router-dom';
import { tagsRequest } from '../api.js';
import {
    TAG_FILTERS,
    DEFAULT_TAG_FILTER,
    TAG_PAGE_SIZE,
    STALE_NOTE,
    TAG_SEPARATORS,
} from '../config.js';
import { useApi } from '../hooks/useApi.js';
import StatusMessage from '../components/StatusMessage.jsx';
import { formatRange } from '../utils/week.js';
import './Tags.css';
import { getKind } from '../utils/tags.js';

const FILTER_LABELS = Object.fromEntries(TAG_FILTERS.map((f) => [f.id, f.label]));

export default function Tags({ range }) {
    const { data, error, stale } = useApi(tagsRequest(range.start, range.end));
    const [filter, setFilter] = useState(DEFAULT_TAG_FILTER);
    const [search, setSearch] = useState('');
    // how many rows are shown, remembered per filter + search + range
    const [shown, setShown] = useState({ view: null, count: TAG_PAGE_SIZE });

    if (error && !data) return <StatusMessage type="error" message={error} />;
    if (!data) return <StatusMessage type="loading" />;

    // how many tags each filter would show
    const counts = { all: data.tags.length, shared: 0, velog: 0, devto: 0 };
    for (const tag of data.tags) counts[getKind(tag)]++;

    const query = search.trim().toLowerCase().replace(TAG_SEPARATORS, '');
    const rows = data.tags
        .filter((tag) => filter === 'all' || getKind(tag) === filter)
        .filter((tag) => tag.tag.includes(query));

    // a new filter, search or range starts again from the first page
    const view = `${range}|${filter}|${query}`;
    const visibleCount = shown.view === view ? shown.count : TAG_PAGE_SIZE;
    const visibleRows = rows.slice(0, visibleCount);
    const showMore = () => setShown({ view, count: visibleCount + TAG_PAGE_SIZE });

    // the biggest value fills the whole bar
    const maxShare = Math.max(...data.tags.map((t) => Math.max(t.velog, t.devto)), 1);
    const toWidth = (value) => `${(value / maxShare) * 100}%`;

    return (
        <>
            {error && <StatusMessage type="error" message={`${error} · ${STALE_NOTE}`} />}
            <div className={stale ? 'is-reloading' : ''}>
                <section className="tags__intro">
                    <div>
                        <span className="tags__eyebrow">{formatRange(data.start, data.end)}</span>
                        <h1 className="tags__title">어떤 태그가 어디서 쓰일까</h1>
                    </div>
                    <label className="tags__search">
                        <span className="visually-hidden">태그 검색</span>
                        <input
                            type="search"
                            placeholder="태그 검색 (예: react, 회고)"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </label>
                </section>

                <section className="card tags__list">
                    <div className="tags__filters">
                        {TAG_FILTERS.map((option) => (
                            <button
                                key={option.id}
                                className={
                                    filter === option.id ? 'tags__filter is-active' : 'tags__filter'
                                }
                                onClick={() => setFilter(option.id)}
                            >
                                {option.label}{' '}
                                <span className="tags__count">{counts[option.id]}</span>
                            </button>
                        ))}
                    </div>

                    <div className="tags__row tags__row--head">
                        <span>태그</span>
                        <span className="text-velog">velog</span>
                        <span className="text-devto">dev.to</span>
                    </div>

                    {rows.length === 0 && <p className="muted">해당하는 태그가 없습니다.</p>}

                    {visibleRows.map((tag) => {
                        const kind = getKind(tag);
                        return (
                            <div className="tags__row" key={tag.tag}>
                                <Link
                                    to={`/tags/${encodeURIComponent(tag.tag)}`}
                                    className="tags__name tags__name--link"
                                >
                                    <span className="tags__text">{tag.tag}</span>
                                    <span className={`tags__badge tags__badge--${kind}`}>
                                        {FILTER_LABELS[kind]}
                                    </span>
                                </Link>
                                <span className="tags__cell">
                                    <span className="tags__track">
                                        <span
                                            className="tags__bar tags__bar--velog"
                                            style={{ width: toWidth(tag.velog) }}
                                        />
                                    </span>
                                    <span className="tags__value text-velog">{tag.velog}%</span>
                                </span>
                                <span className="tags__cell">
                                    <span className="tags__track">
                                        <span
                                            className="tags__bar tags__bar--devto"
                                            style={{ width: toWidth(tag.devto) }}
                                        />
                                    </span>
                                    <span className="tags__value text-devto">{tag.devto}%</span>
                                </span>
                            </div>
                        );
                    })}

                    {visibleRows.length < rows.length && (
                        <button className="tags__more" onClick={showMore}>
                            더 보기{' '}
                            <span className="tags__count">
                                {visibleRows.length} / {rows.length}
                            </span>
                        </button>
                    )}
                </section>
            </div>
        </>
    );
}
