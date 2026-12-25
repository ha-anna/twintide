import { useState } from 'react';
import { RANGE_PRESETS, MAX_RANGE_DAYS, MS_PER_DAY } from '../config.js';
import { daysAgo, today } from '../utils/date.js';
import './RangeSelector.css';

function daysBetween(start, end) {
    return Math.round((new Date(end) - new Date(start)) / MS_PER_DAY);
}

export default function RangeSelector({ range, onRangeChange, dataStart }) {
    const [pickerOpen, setPickerOpen] = useState(false);
    const gap = daysBetween(range.start, range.end);

    // is the current range one of the presets and ending today?
    const activePreset = range.end === today() ? RANGE_PRESETS.find((p) => p.days === gap) : null;

    function pickPreset(days) {
        setPickerOpen(false);
        onRangeChange({ start: daysAgo(days), end: today() });
    }

    function pickDate(field, value) {
        const next = { ...range, [field]: value };
        const diff = daysBetween(next.start, next.end);
        if (diff >= 0 && diff <= MAX_RANGE_DAYS) {
            onRangeChange(next);
        }
    }

    return (
        <div className="range-selector" role="group" aria-label="기간">
            {RANGE_PRESETS.map((p) => (
                <button
                    key={p.days}
                    className={
                        activePreset?.days === p.days && !pickerOpen
                            ? 'range-selector__button is-active'
                            : 'range-selector__button'
                    }
                    onClick={() => pickPreset(p.days)}
                >
                    {p.label}
                </button>
            ))}

            <button
                className={
                    !activePreset || pickerOpen
                        ? 'range-selector__button is-active'
                        : 'range-selector__button'
                }
                onClick={() => setPickerOpen(!pickerOpen)}
                aria-label="날짜 선택"
            >
                📅
            </button>

            {pickerOpen && (
                <div className="range-selector__picker">
                    <div className="range-selector__dates">
                        <label className="range-selector__field">
                            <span>시작</span>
                            <input
                                type="date"
                                value={range.start}
                                min={dataStart}
                                max={range.end}
                                onChange={(e) => pickDate('start', e.target.value)}
                            />
                        </label>
                        <span className="range-selector__dash">~</span>
                        <label className="range-selector__field">
                            <span>끝</span>
                            <input
                                type="date"
                                value={range.end}
                                min={range.start}
                                max={today()}
                                onChange={(e) => pickDate('end', e.target.value)}
                            />
                        </label>
                        <span className="range-selector__gap">{gap}일</span>
                    </div>
                    {dataStart && (
                        <p className="range-selector__note">
                            데이터는 {dataStart.slice(5, 7).replace(/^0/, '')}월{' '}
                            {dataStart.slice(8, 10).replace(/^0/, '')}일부터 수집되었습니다
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
