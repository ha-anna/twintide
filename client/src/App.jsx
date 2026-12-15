import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { statsRequest, tagsRequest } from './api.js';
import { DEFAULT_RANGE_DAYS } from './config.js';
import { preload } from './hooks/useApi.js';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Overview from './pages/Overview.jsx';
import Tags from './pages/Tags.jsx';
import About from './pages/About.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
    const [days, setDays] = useState(DEFAULT_RANGE_DAYS);

    // load both pages for the chosen range, so switching pages is instant
    useEffect(() => {
        preload(statsRequest(days));
        preload(tagsRequest(days));
    }, [days]);

    return (
        <div className="page">
            <Header days={days} onDaysChange={setDays} />
            <main className="page__main">
                <Routes>
                    <Route path="/" element={<Overview days={days} />} />
                    <Route path="/tags" element={<Tags days={days} />} />
                    <Route path="/about" element={<About />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
}
