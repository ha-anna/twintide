import { STAR_VIEWBOX, starPoints } from '../utils/shapes.js';
import './StatCard.css';

const BURST = starPoints(8, 58, 26);

// variant: 'default' | 'dark' | 'velog' | 'devto' | 'split' | 'highlight'
export default function StatCard({ label, note, variant = 'default', children }) {
    const footer = (
        <div className="stat-card__labels">
            <span className="stat-card__label">{label}</span>
            {note && <span className="stat-card__note">{note}</span>}
        </div>
    );

    // the split card shows its content edge to edge, with the label underneath
    const labelAtBottom = variant === 'split';

    return (
        <div className={`stat-card stat-card--${variant}`}>
            {variant === 'highlight' && (
                <svg
                    className="stat-card__star"
                    viewBox={`0 0 ${STAR_VIEWBOX} ${STAR_VIEWBOX}`}
                    aria-hidden="true"
                >
                    <polygon points={BURST} />
                </svg>
            )}
            {!labelAtBottom && footer}
            {children}
            {labelAtBottom && footer}
        </div>
    );
}
