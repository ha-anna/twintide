const LEVEL_LABELS = {
    info: 'INFO',
    warn: 'WARN',
    error: 'ERROR',
};

function log(level, ...messages) {
    const time = new Date().toISOString();
    const output = level === 'error' ? console.error : console.log;
    output(`[${time}] ${LEVEL_LABELS[level]}`, ...messages);
}

export const logger = {
    info: (...messages) => log('info', ...messages),
    warn: (...messages) => log('warn', ...messages),
    error: (...messages) => log('error', ...messages),
};
