import { Link } from 'react-router-dom';
import './NotFound.css';

export default function NotFound() {
    return (
        <section className="card not-found">
            <h1 className="not-found__title">페이지를 찾을 수 없어요</h1>
            <p className="muted">주소가 바뀌었거나 없는 페이지입니다.</p>
            <Link to="/" className="not-found__link">
                개요로 돌아가기 →
            </Link>
        </section>
    );
}
