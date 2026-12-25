// 5 -> "05"
const TIME_DIGITS = 2;
const pad = (value) => String(value).padStart(TIME_DIGITS, '0');

function formatDay(date) {
    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

// "12월 10일 ~ 12월 16일"
export function formatRange(start, end) {
    return `${formatDay(new Date(start))} ~ ${formatDay(new Date(end))}`;
}

// "2026-12-12T21:17:00Z" -> "12월 13일 06:17" (in the viewer's time zone)
export function formatDateTime(value) {
    const date = new Date(value);
    return `${formatDay(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
