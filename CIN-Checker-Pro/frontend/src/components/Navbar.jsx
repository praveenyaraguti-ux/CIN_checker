import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import './Navbar.css';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/checker', label: 'Checker' },
  { to: '/history', label: 'History' },
  { to: '/about', label: 'About' },
];

function Navbar() {
  return (
    <nav className="navbar glass">
      <div className="nav-container">
        <Link to="/" className="nav-logo neon-text">
          ◇ CIN CHECKER PRO
        </Link>
        <ul className="nav-menu">
          {links.map(({ to, label, end }) => (
            <li className="nav-item" key={to}>
              <NavLink to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
