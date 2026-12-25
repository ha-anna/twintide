import { SOURCES } from '../config.js';
import { formatDateTime, formatRange } from '../utils/week.js';
import './Hero.css';
import { STAR_VIEWBOX, starPoints } from '../utils/shapes.js';

const BURST = starPoints(12, 58, 40);
const SPARKLE = starPoints(4, 58, 16);

export default function Hero({ start, end, updatedAt }) {
    return (
        <section className="hero">
            <svg
                className="hero__burst"
                viewBox={`0 0 ${STAR_VIEWBOX} ${STAR_VIEWBOX}`}
                aria-hidden="true"
            >
                <polygon points={BURST} />
            </svg>
            <svg
                className="hero__sparkle"
                viewBox={`0 0 ${STAR_VIEWBOX} ${STAR_VIEWBOX}`}
                aria-hidden="true"
            >
                <polygon points={SPARKLE} />
            </svg>

            <div className="hero__text">
                <span className="hero__eyebrow">{formatRange(start, end)}</span>
                <h1 className="hero__title">
                    요즘, <span className="hero__highlight hero__highlight--velog">한국</span>과{' '}
                    <span className="hero__highlight hero__highlight--devto">해외</span>
                    <br />
                    개발자는 무엇을 썼을까
                </h1>
                <p className="hero__subtitle">
                    velog와 dev.to 트렌딩 글의 태그를 나란히 비교합니다.
                </p>
                {updatedAt && (
                    <span className="hero__updated">
                        마지막 업데이트 · {formatDateTime(updatedAt)}
                    </span>
                )}
            </div>

            <div className="hero__legend">
                {Object.entries(SOURCES).map(([key, source]) => (
                    <span
                        key={key}
                        className="hero__pill"
                        style={{ background: source.color, color: source.textColor }}
                    >
                        {source.label} · {source.region}
                    </span>
                ))}
            </div>
        </section>
    );
}
