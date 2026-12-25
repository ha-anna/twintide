import { statsRequest, dailyRequest } from '../api.js';
import { STALE_NOTE } from '../config.js';
import { useApi } from '../hooks/useApi.js';
import Hero from '../components/Hero.jsx';
import SideTags from '../components/SideTags.jsx';
import StatCards from '../components/StatCards.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
import TagComparison from '../components/TagComparison.jsx';
import TopPosts from '../components/TopPosts.jsx';
import TrendingTags from '../components/TrendingTags.jsx';
import './Overview.css';

export default function Overview({ range }) {
    const { data: stats, error, stale } = useApi(statsRequest(range.start, range.end));
    const { data: dailyData } = useApi(dailyRequest(range.start, range.end));

    if (error && !stats) return <StatusMessage type="error" message={error} />;
    if (!stats) return <StatusMessage type="loading" />;

    return (
        <>
            {error && <StatusMessage type="error" message={`${error} · ${STALE_NOTE}`} />}
            <div className={stale ? 'is-reloading' : ''}>
                <Hero start={stats.start} end={stats.end} updatedAt={stats.updatedAt} />
                <StatCards totals={stats.totals} tags={stats.tags} />
                <div className="overview-tags__container">
                    <TagComparison tags={stats.tags} />
                    <TrendingTags dailyData={dailyData} />
                </div>
                <SideTags sideTags={stats.sideTags} />
                <TopPosts topPosts={stats.topPosts} />
            </div>
        </>
    );
}
