import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SORT_OPTIONS, VISIBLE_TAGS, DEFAULT_SORT } from '../config.js';
import './TagComparison.css';
import { getKind } from '../utils/tags.js';

function sortTags(tags, sortBy) {
    const sorted = [...tags];
    if (sortBy === 'gap') {
        sorted.sort((a, b) => Math.abs(b.velog - b.devto) - Math.abs(a.velog - a.devto));
    } else {
        sorted.sort((a, b) => b[sortBy] - a[sortBy]);
    }
    return sorted.slice(0, VISIBLE_TAGS);
}

export default function TagComparison({ tags }) {
    const [sortBy, setSortBy] = useState(DEFAULT_SORT);

    const sharedTags = tags.filter((t) => getKind(t) === 'shared');
    const rows = sortTags(sharedTags, sortBy);

    // the biggest value fills the whole bar, the rest scale to it
    const maxShare = Math.max(...rows.map((t) => Math.max(t.velog, t.devto)), 1);
    const toWidth = (value) => `${(value / maxShare) * 100}%`;

    return (
        <section className="card tag-comparison">
            <div className="tag-comparison__header">
                <div>
                    <h2>태그 점유율 비교</h2>
                    <p className="muted">트렌딩 글 중 해당 태그를 쓴 비율</p>
                </div>
                <div className="tag-comparison__sort">
                    {SORT_OPTIONS.map((option) => (
                        <button
                            key={option.id}
                            className={
                                sortBy === option.id
                                    ? 'tag-comparison__sort-button is-active'
                                    : 'tag-comparison__sort-button'
                            }
                            onClick={() => setSortBy(option.id)}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="tag-comparison__row tag-comparison__row--labels">
                <span className="text-velog">← velog</span>
                <span />
                <span className="text-devto">dev.to →</span>
            </div>

            {rows.map((tag) => (
                <div className="tag-comparison__row" key={tag.tag}>
                    <div className="tag-comparison__side tag-comparison__side--velog">
                        <span className="tag-comparison__value text-velog">{tag.velog}%</span>
                        <div className="tag-comparison__track">
                            <div
                                className="tag-comparison__bar tag-comparison__bar--velog"
                                style={{ width: toWidth(tag.velog) }}
                            />
                        </div>
                    </div>
                    <Link
                        to={`/tags/${encodeURIComponent(tag.tag)}`}
                        className="tag-comparison__tag"
                    >
                        {tag.tag}
                    </Link>
                    <div className="tag-comparison__side">
                        <div className="tag-comparison__track">
                            <div
                                className="tag-comparison__bar tag-comparison__bar--devto"
                                style={{ width: toWidth(tag.devto) }}
                            />
                        </div>
                        <span className="tag-comparison__value text-devto">{tag.devto}%</span>
                    </div>
                </div>
            ))}
        </section>
    );
}
