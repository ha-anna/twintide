const MS_PER_DAY = 24 * 60 * 60 * 1000;

function formatDay(date) {
    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

// 3 -> "최근 3일 · 12월 11일~13일"
export function formatRange(days) {
    const end = new Date();
    const start = new Date(end.getTime() - (days - 1) * MS_PER_DAY);
    return `최근 ${days}일 · ${formatDay(start)}~${formatDay(end)}`;
}
