import { useEffect, useState } from 'react';
import { fetchStats } from '../api.js';
import TagComparison from '../components/TagComparison.jsx';

export default function Overview() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchStats()
            .then(setStats)
            .catch((err) => setError(err.message));
    }, []);

    if (error) return <p>데이터를 불러오지 못했습니다: {error}</p>;
    if (!stats) return <p>불러오는 중...</p>;

    return <TagComparison tags={stats.tags} />;
}
