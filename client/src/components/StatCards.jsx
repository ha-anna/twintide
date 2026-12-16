import { SOURCES } from '../config.js';
import StatCard from './StatCard.jsx';
import './StatCards.css';
import { getKind } from '../utils/tags.js';

function shareGap(tag) {
    return Math.abs(tag.velog - tag.devto);
}

function findTop(tags, score) {
    return tags.reduce((best, tag) => (score(tag) > score(best) ? tag : best), tags[0]);
}

export default function StatCards({ totals, tags }) {
    const sharedCount = tags.filter((t) => getKind(t) === 'shared').length;
    const biggestGap = tags.length ? findTop(tags, shareGap) : null;
    const topBySite = tags.length
        ? Object.keys(SOURCES).map((key) => ({ key, tag: findTop(tags, (t) => t[key]) }))
        : [];
    const sameTop =
        topBySite.length > 0 && topBySite.every((s) => s.tag.tag === topBySite[0].tag.tag);
    const gapSide = biggestGap && biggestGap.velog < biggestGap.devto ? 'devto' : 'velog';

    return (
        <section className="stat-cards">
            <StatCard label="수집한 글" note="태그가 있는 글 · 비교는 비율(%)로" variant="split">
                {Object.entries(SOURCES).map(([key, source]) => (
                    <div
                        key={key}
                        className="stat-cards__half"
                        style={{ background: source.color, color: source.textColor }}
                    >
                        <span>{source.label}</span>
                        <span className="stat-cards__number">
                            {(totals[key] ?? 0).toLocaleString()}
                        </span>
                    </div>
                ))}
            </StatCard>

            <StatCard label="공통 태그" note="많이 쓴 태그 중 양쪽 모두에 있는 태그" variant="dark">
                <div>
                    <span className="stat-cards__number stat-cards__number--large">
                        {sharedCount}
                    </span>
                    <span className="stat-cards__of"> / 상위 {tags.length}개</span>
                </div>
                <div className="stat-cards__slots" aria-hidden="true">
                    {tags.map((tag, index) => (
                        <span
                            key={tag.tag}
                            className={
                                index < sharedCount
                                    ? 'stat-cards__slot stat-cards__slot--filled'
                                    : 'stat-cards__slot'
                            }
                        />
                    ))}
                </div>
            </StatCard>

            {biggestGap && (
                <StatCard label="가장 큰 차이" variant={gapSide}>
                    <span className={`stat-cards__tag text-${gapSide}`}>{biggestGap.tag}</span>
                    <span className="stat-cards__compare">
                        <span className="text-velog">{biggestGap.velog}%</span> vs{' '}
                        <span className="text-devto">{biggestGap.devto}%</span>
                    </span>
                </StatCard>
            )}

            {topBySite.length > 0 && (
                <StatCard
                    label="★ 사이트별 1위 태그"
                    note={
                        sameTop
                            ? `양쪽 모두 ${topBySite[0].tag.tag}`
                            : '각 사이트에서 가장 많이 쓴 태그'
                    }
                    variant="highlight"
                >
                    <div className="stat-cards__tops">
                        {topBySite.map(({ key, tag }) => (
                            <div key={key} className="stat-cards__top">
                                <span
                                    className="stat-cards__site"
                                    style={{
                                        background: SOURCES[key].color,
                                        color: SOURCES[key].textColor,
                                    }}
                                >
                                    {SOURCES[key].label}
                                </span>
                                <span className="stat-cards__top-tag">{tag.tag}</span>
                                <span className="stat-cards__compare">{tag[key]}%</span>
                            </div>
                        ))}
                    </div>
                </StatCard>
            )}
        </section>
    );
}
