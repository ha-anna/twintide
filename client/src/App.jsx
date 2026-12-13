import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { DEFAULT_RANGE_DAYS } from './config.js';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Overview from './pages/Overview.jsx';
import Tags from './pages/Tags.jsx';

export default function App() {
    const [days, setDays] = useState(DEFAULT_RANGE_DAYS);

    return (
        <div className="page">
            <Header days={days} onDaysChange={setDays} />
            <main>
                <Routes>
                    <Route path="/" element={<Overview days={days} />} />
                    <Route path="/tags" element={<Tags />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
}
