import { statsRequest } from '../api.js';
import { STALE_NOTE } from '../config.js';
import { useApi } from '../hooks/useApi.js';
import Hero from '../components/Hero.jsx';
import SideTags from '../components/SideTags.jsx';
import StatCards from '../components/StatCards.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
import TagComparison from '../components/TagComparison.jsx';
import TopPosts from '../components/TopPosts.jsx';

export default function Overview({ days }) {
    const { data: stats, error, stale } = useApi(statsRequest(days));

    if (error && !stats) return <StatusMessage type="error" message={error} />;
    if (!stats) return <StatusMessage type="loading" />;

    return (
        <>
            {error && <StatusMessage type="error" message={`${error} · ${STALE_NOTE}`} />}
            <div className={stale ? 'is-reloading' : ''}>
                <Hero days={stats.days} updatedAt={stats.updatedAt} />
                <StatCards totals={stats.totals} tags={stats.tags} />
                <TagComparison tags={stats.tags} />
                <SideTags sideTags={stats.sideTags} />
                <TopPosts topPosts={stats.topPosts} />
            </div>
        </>
    );
}
