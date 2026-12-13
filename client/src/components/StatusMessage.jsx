import { useEffect, useState } from 'react';
import { LOADING_DELAY_MS } from '../config.js';
import './StatusMessage.css';

// loading waits a moment before showing, so fast loads don't flash
export default function StatusMessage({ type, message }) {
    const [delayPassed, setDelayPassed] = useState(false);

    useEffect(() => {
        if (type === 'error') return;
        const timer = setTimeout(() => setDelayPassed(true), LOADING_DELAY_MS);
        return () => clearTimeout(timer);
    }, [type]);

    if (type !== 'error' && !delayPassed) return null;

    return (
        <div
            className={`card status-message status-message--${type}`}
            role={type === 'error' ? 'alert' : 'status'}
        >
            {type === 'error' ? (
                <>
                    <strong>데이터를 불러오지 못했습니다</strong>
                    <span className="muted">{message}</span>
                </>
            ) : (
                <span>불러오는 중...</span>
            )}
        </div>
    );
}
