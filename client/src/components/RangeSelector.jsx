import { RANGE_OPTIONS } from '../config.js';
import './RangeSelector.css';

export default function RangeSelector({ days, onChange }) {
    return (
        <div className="range-selector" role="group" aria-label="기간">
            {RANGE_OPTIONS.map((option) => (
                <button
                    key={option.days}
                    className={
                        option.days === days
                            ? 'range-selector__button is-active'
                            : 'range-selector__button'
                    }
                    onClick={() => onChange(option.days)}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}
