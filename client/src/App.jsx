import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { statsRequest, tagsRequest, dailyRequest } from './api.js';
import { daysAgo, today } from './utils/date.js';
import { preload, useApi } from './hooks/useApi.js';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Overview from './pages/Overview.jsx';
import Tags from './pages/Tags.jsx';
import About from './pages/About.jsx';
import TagDetail from './pages/TagDetail.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
    const [range, setRange] = useState({ start: daysAgo(7), end: today() });
    const { data: statsData } = useApi(statsRequest(range.start, range.end));

    useEffect(() => {
        preload(statsRequest(range.start, range.end));
        preload(tagsRequest(range.start, range.end));
        preload(dailyRequest(range.start, range.end));
    }, [range.start, range.end]);

    const dataStart = statsData?.dataStart?.slice(0, 10) ?? null;

    return (
        <div className="page">
            <Header range={range} onRangeChange={setRange} dataStart={dataStart} />
            <main className="page__main">
                <Routes>
                    <Route path="/" element={<Overview range={range} />} />
                    <Route path="/tags" element={<Tags range={range} />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/tags/:tag" element={<TagDetail range={range} />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
}
