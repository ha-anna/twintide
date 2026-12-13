import { Routes, Route } from 'react-router-dom';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Overview from './pages/Overview.jsx';
import Tags from './pages/Tags.jsx';

export default function App() {
    return (
        <div className="page">
            <Header />
            <main>
                <Routes>
                    <Route path="/" element={<Overview />} />
                    <Route path="/tags" element={<Tags />} />
                </Routes>
            </main>
            <Footer />
        </div>
    );
}
