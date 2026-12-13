import { useEffect, useState } from 'react';

// answers we already have, so going back to a page or range is instant
// (data changes twice a day, a browser refresh clears it)
const results = new Map();
// requests still on the way, so the same data is never fetched twice at once
const pending = new Map();

function request({ key, load }) {
    if (!pending.has(key)) {
        const promise = load()
            .then((result) => {
                results.set(key, result);
                return result;
            })
            .finally(() => pending.delete(key));
        pending.set(key, promise);
    }
    return pending.get(key);
}

// start loading in the background, before a page asks for it
export function preload(req) {
    if (results.has(req.key)) return;
    // errors are shown by the page that uses the data
    request(req).catch(() => {});
}

const NO_ERROR = { key: null, message: null };

// loads `req`, keeps the last data on screen while a new key loads or fails
// `stale` is true when that data belongs to another key (e.g. the previous range)
export function useApi(req) {
    const { key } = req;
    // which key's data is on screen (stays on the old one while a new key loads)
    const [shownKey, setShownKey] = useState(null);
    const [failed, setFailed] = useState(NO_ERROR);
    const [requestedKey, setRequestedKey] = useState(key);

    // a new key starts clean, so coming back to a key that failed shows loading
    // while it tries again, not the old error
    if (requestedKey !== key) {
        setRequestedKey(key);
        setFailed(NO_ERROR);
    }

    // cached data can be shown right away
    if (results.has(key) && shownKey !== key) setShownKey(key);

    useEffect(() => {
        if (results.has(key)) return;

        // ignore answers to requests that were replaced by a newer one
        let replaced = false;

        request(req)
            .then(() => {
                if (!replaced) setShownKey(key);
            })
            .catch((err) => {
                if (!replaced) setFailed({ key, message: err.message });
            });

        return () => {
            replaced = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);

    const error = failed.key === key ? failed.message : null;
    const data = results.get(shownKey) ?? null;

    return {
        data,
        error,
        loading: !results.has(key) && !error,
        stale: data !== null && shownKey !== key,
    };
}
