import { Line, LineChart, Tooltip } from 'recharts';
import { Link } from 'react-router-dom';
import { SOURCES } from '../config.js';
import './TrendingTags.css';

const COLORS = { velog: '#2643d6', devto: '#cc3d79' };
const RISING_LIMIT = 5;

function TagSparkline({ dailyShares, color }) {
    if (dailyShares.length < 2) return null;

    return (
        <div className="trending-tags__sparkline" aria-hidden="true">
            <LineChart
                width={84}
                height={34}
                data={dailyShares}
                margin={{ top: 4, right: 4, bottom: 4, left: 4 }}
            >
                <Tooltip
                    formatter={(value) => `${value}%`}
                    contentStyle={{ fontSize: 11, padding: '2px 6px' }}
                    labelStyle={{ display: 'none' }}
                />
                <Line
                    type="linear"
                    dataKey="share"
                    stroke={color}
                    strokeWidth={3}
                    strokeLinecap="round"
                    dot={false}
                    activeDot={{ r: 3, fill: color }}
                    isAnimationActive={false}
                />
            </LineChart>
        </div>
    );
}

function computeRising(dailyData) {
    if (!dailyData?.tags?.length || !dailyData.dates?.length) return [];

    const dates = dailyData.dates;
    const mid = Math.floor(dates.length / 2);
    if (mid === 0) return [];

    const rising = [];

    for (const { tag, daily } of dailyData.tags) {
        for (const source of Object.keys(SOURCES)) {
            const firstHalf = daily.slice(0, mid);
            const secondHalf = daily.slice(mid);

            const avgBefore = firstHalf.reduce((s, d) => s + d[source], 0) / firstHalf.length;
            const avgAfter = secondHalf.reduce((s, d) => s + d[source], 0) / secondHalf.length;
            const change = Number((avgAfter - avgBefore).toFixed(1));

            if (change > 0 && avgAfter >= 1) {
                rising.push({
                    tag,
                    source,
                    change,
                    label: `+${change}%p`,
                    sparkline: daily.map((d) => ({ share: d[source] })),
                });
            }
        }
    }

    rising.sort((a, b) => b.change - a.change);
    return rising.slice(0, RISING_LIMIT);
}

export default function TrendingTags({ dailyData }) {
    const rising = computeRising(dailyData);

    if (rising.length === 0) return null;

    return (
        <section className="card trending-tags">
            <h2 className="trending-tags__title">급상승 태그</h2>
            <p className="trending-tags__sub">기간 전반 대비 후반 점유율 변화</p>

            <ul className="trending-tags__list">
                {rising.map(({ tag, source, label, sparkline }) => (
                    <li
                        key={`${source}-${tag}`}
                        className={`trending-tags__row trending-tags__row--${source}`}
                    >
                        <div className="trending-tags__label">
                            <Link
                                to={`/tags/${encodeURIComponent(tag)}`}
                                className="trending-tags__tag"
                            >
                                {tag}
                            </Link>
                            <span className={`trending-tags__platform text-${source}`}>
                                {SOURCES[source]?.label ?? source}
                            </span>
                        </div>

                        <TagSparkline dailyShares={sparkline} color={COLORS[source]} />

                        <span className="trending-tags__badge">{label}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
