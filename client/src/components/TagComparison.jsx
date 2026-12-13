import { useState } from 'react';
import './TagComparison.css';
import { SORT_OPTIONS, VISIBLE_TAGS, DEFAULT_SORT } from '../config.js';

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
    const sharedTags = tags.filter((t) => t.velog > 0 && t.devto > 0);
    const rows = sortTags(sharedTags, sortBy);

    const maxShare = Math.max(...rows.map((t) => Math.max(t.velog, t.devto)), 1);
    const toWidth = (value) => `${(value / maxShare) * 100}%`;

    return (
        <section className="card tag-comparison">
            <div className="tag-comparison__header">
                <div>
                    <h2>태그 점유율 비교</h2>
                    <p className="muted">트렌딩 글 중 해당 태그를 쓴 비율</p>
                </div>
                <div className="sort-buttons">
                    {SORT_OPTIONS.map((option) => (
                        <button
                            key={option.id}
                            className={sortBy === option.id ? 'active' : ''}
                            onClick={() => setSortBy(option.id)}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="tag-row tag-row--labels">
                <span className="velog-text">← velog</span>
                <span />
                <span className="devto-text">dev.to →</span>
            </div>

            {rows.map((tag) => (
                <div className="tag-row" key={tag.tag}>
                    <div className="bar-side bar-side--velog">
                        <span className="velog-text value">{tag.velog}%</span>
                        <div className="track">
                            <div className="bar bar--velog" style={{ width: toWidth(tag.velog) }} />
                        </div>
                    </div>
                    <span className="tag-name">{tag.tag}</span>
                    <div className="bar-side">
                        <div className="track">
                            <div className="bar bar--devto" style={{ width: toWidth(tag.devto) }} />
                        </div>
                        <span className="devto-text value">{tag.devto}%</span>
                    </div>
                </div>
            ))}
        </section>
    );
}
