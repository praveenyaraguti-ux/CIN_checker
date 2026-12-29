import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer glass">
      <div className="footer-content">
        <p>&copy; {new Date().getFullYear()} CIN Checker Pro. Format validation only, not legal advice or an MCA record.</p>
        <p>
          <Link to="/">Home</Link> | <Link to="/checker">Checker</Link> | <Link to="/history">History</Link> | <Link to="/about">About</Link>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
