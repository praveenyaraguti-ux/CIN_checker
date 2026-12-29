import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import { ZapIcon, ListCheckIcon, SearchIcon, PhoneIcon, ClipboardIcon, DownloadIcon } from '../components/Icons';

function Home() {
  const scrollToFormat = () => {
    document.getElementById('cin-format')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="home">

      <section className="hero-section">
        <div className="hero-background"></div>
        <div className="hero-content">
          <div className="hero-label">For CAs, lawyers & company-formation teams</div>
          <h1 className="hero-title">Check any CIN or LLPIN <span className="highlight">in a second</span></h1>
          <p className="hero-description">
            Paste a list, get a clear verdict for every entry — valid or not, which state, which year, listed or unlisted — and a plain-English reason when something is wrong.
          </p>
          <div className="hero-buttons">
            <Link to="/checker" className="btn btn-primary btn-lg">Start Checking Now</Link>
            <button onClick={scrollToFormat} className="btn btn-secondary btn-lg">How a CIN works</button>
          </div>
          <div className="hero-features">
            <div className="hero-feature">Instant results</div>
            <div className="hero-feature">Batch of up to 500</div>
            <div className="hero-feature">Searchable history</div>
            <div className="hero-feature">CSV export</div>
          </div>
        </div>
      </section>

      <section className="why-section">
        <div className="why-container">
          <h2>Why use it</h2>
          <p className="why-subtitle">Built for the daily grind of due diligence and company formation.</p>

          <div className="features-grid">
            <div className="feature-card glass-card">
              <div className="feature-icon"><ZapIcon size={26} /></div>
              <h3>Instant batch checks</h3>
              <p>One CIN or hundreds, one per line. Results appear as soon as you press the button.</p>
            </div>
            <div className="feature-card glass-card">
              <div className="feature-icon"><ListCheckIcon size={26} /></div>
              <h3>Errors that explain</h3>
              <p>"Invalid length: expected 21, got 20" or "Unknown state code: XX", never just "invalid".</p>
            </div>
            <div className="feature-card glass-card">
              <div className="feature-icon"><SearchIcon size={26} /></div>
              <h3>Decoded details</h3>
              <p>Type, state, year of incorporation, company class and listed/unlisted status, read straight from the number.</p>
            </div>
            <div className="feature-card glass-card">
              <div className="feature-icon"><PhoneIcon size={26} /></div>
              <h3>Works on your phone</h3>
              <p>A layout that adapts from phone to desktop, with large touch targets throughout.</p>
            </div>
            <div className="feature-card glass-card">
              <div className="feature-icon"><ClipboardIcon size={26} /></div>
              <h3>Searchable history</h3>
              <p>Every check is saved to your History. Search it, filter valid or invalid, export it, or clear it any time. No sign-up.</p>
            </div>
            <div className="feature-card glass-card">
              <div className="feature-icon"><DownloadIcon size={26} /></div>
              <h3>Copy or export</h3>
              <p>Copy to a spreadsheet or download a CSV in one click.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cin-format-section" id="cin-format">
        <div className="cin-container">
          <h2>Read a CIN in 10 seconds</h2>
          <p>A Corporate Identity Number is 21 characters made of six parts. Tap or hover over a part to see what it means.</p>

          <div className="cin-example">
            <div className="cin-example-label">Example: L65110DL1999PTC099999</div>
            <div className="cin-breakdown">
              <span className="cin-part part-1" title="L: Listed (U = Unlisted)">L</span>
              <span className="cin-part part-2" title="65110: Industry Code">65110</span>
              <span className="cin-part part-3" title="DL: State Code">DL</span>
              <span className="cin-part part-4" title="1999: Year">1999</span>
              <span className="cin-part part-5" title="PTC: Private Limited Company">PTC</span>
              <span className="cin-part part-6" title="099999: Sequential">099999</span>
            </div>
          </div>

          <div className="cin-legend">
            <div className="legend-row">
              <div className="legend-item">
                <span className="legend-box" style={{background: '#00D9FF'}}></span>
                <span>1 char · listing</span>
              </div>
              <div className="legend-item">
                <span className="legend-box" style={{background: '#00F0FF'}}></span>
                <span>5 digits · industry</span>
              </div>
              <div className="legend-item">
                <span className="legend-box" style={{background: '#00D9FF'}}></span>
                <span>2 letters · state</span>
              </div>
            </div>
            <div className="legend-row">
              <div className="legend-item">
                <span className="legend-box" style={{background: '#00F0FF'}}></span>
                <span>4 digits · year</span>
              </div>
              <div className="legend-item">
                <span className="legend-box" style={{background: '#00D9FF'}}></span>
                <span>3 letters · type</span>
              </div>
              <div className="legend-item">
                <span className="legend-box" style={{background: '#00F0FF'}}></span>
                <span>6 digits · reg. no.</span>
              </div>
            </div>
          </div>

          <p className="llpin-note">An LLPIN is simpler: 3 letters, a hyphen and 4 digits, like <code>AAA-1234</code>.</p>
        </div>
      </section>

      <section className="final-cta">
        <div className="cta-container glass-card">
          <h2>Ready to check?</h2>
          <p>No sign-up. Paste your list and get answers.</p>
          <Link to="/checker" className="btn btn-primary btn-lg">Start Checking Now</Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
