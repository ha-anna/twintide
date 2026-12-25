import { Link, NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../config.js';
import RangeSelector from './RangeSelector.jsx';
import './Header.css';

export default function Header({ range, onRangeChange, dataStart }) {
    return (
        <header className="header">
            <div className="header__left">
                <Link to="/" className="header__brand">
                    <img src="/logo.svg" alt="" className="header__logo" />
                    <span className="header__name">twintide</span>
                </Link>

                <nav className="header__nav">
                    {NAV_ITEMS.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === '/'}
                            className={({ isActive }) =>
                                isActive ? 'header__link is-active' : 'header__link'
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
            </div>

            <RangeSelector range={range} onRangeChange={onRangeChange} dataStart={dataStart} />
        </header>
    );
}
