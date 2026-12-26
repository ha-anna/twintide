import { Link } from 'react-router-dom';
import { SOURCES } from '../config.js';
import './SideTags.css';

// "dev.to" for velog, "velog" for dev.to
function otherLabels(source) {
    return Object.keys(SOURCES)
        .filter((s) => s !== source)
        .map((s) => SOURCES[s].label)
        .join(', ');
}

export default function SideTags({ sideTags = {} }) {
    return (
        <section className="split-grid">
            {Object.keys(SOURCES).map((source) => {
                const list = sideTags[source] ?? [];

                return (
                    <div className="card side-tags" key={source}>
                        <h2 className="side-tags__title">
                            {SOURCES[source].label}에서 주로 쓰는 태그
                        </h2>
                        <p className="muted">{otherLabels(source)}에서는 거의 보이지 않음</p>

                        {list.length === 0 ? (
                            <p className="muted">아직 데이터가 부족해요</p>
                        ) : (
                            <ul className="side-tags__chips">
                                {list.map((t) => (
                                    <Link
                                        to={`/tags/${encodeURIComponent(t.tag)}`}
                                        className={`side-tags__chip side-tags__chip--${source}`}
                                        key={t.tag}
                                    >
                                        {t.tag}
                                        <span className="side-tags__share">{t.share}%</span>
                                    </Link>
                                ))}
                            </ul>
                        )}
                    </div>
                );
            })}
        </section>
    );
}
