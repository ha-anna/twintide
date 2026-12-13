import { MS_PER_DAY } from '../config.js';

// 5 -> "05"
const TIME_DIGITS = 2;
const pad = (value) => String(value).padStart(TIME_DIGITS, '0');

function formatDay(date) {
    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

// 3 -> "최근 3일 · 12월 10일~12월 13일"
export function formatRange(days) {
    const end = new Date();
    const start = new Date(end.getTime() - days * MS_PER_DAY);
    return `최근 ${days}일 · ${formatDay(start)}~${formatDay(end)}`;
}

// "2026-12-12T21:17:00Z" -> "12월 13일 06:17" (in the viewer's time zone)
export function formatDateTime(value) {
    const date = new Date(value);
    return `${formatDay(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
