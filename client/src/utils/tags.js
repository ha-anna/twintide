import { MIN_TAG_POSTS } from '../config.js';

// which side uses the tag: 'shared', 'velog' or 'devto'
export function getKind(tag) {
    const counts = tag.counts ?? {};
    const onVelog = (counts.velog ?? 0) >= MIN_TAG_POSTS;
    const onDevto = (counts.devto ?? 0) >= MIN_TAG_POSTS;
    if (onVelog && onDevto) return 'shared';
    if (onVelog) return 'velog';
    if (onDevto) return 'devto';
    // rare on both sides: decide by who uses it at all
    if (tag.velog > 0 && tag.devto > 0) return 'shared';
    return tag.velog > 0 ? 'velog' : 'devto';
}
