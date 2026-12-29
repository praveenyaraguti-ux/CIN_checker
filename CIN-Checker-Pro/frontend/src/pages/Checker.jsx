import React, { useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './Checker.css';
import { API_BASE_URL } from '../api';
import {
  CheckIcon, CrossIcon, CopyIcon, DownloadIcon, UploadIcon, AlertIcon, ListCheckIcon,
} from '../components/Icons';

const MAX_ENTRIES = 500;
const SAMPLE = 'L65110DL1999PTC099999\nU67890MH2010PLC123456\nL28940KA1981PLC004269\nINVALID123\nL65110DL0001PTC099999\nAAA-1234';

const parseEntries = (text) => text.split(/[\n,;\t]+/).map((e) => e.trim()).filter(Boolean);

function Checker() {
  const [entries, setEntries] = useState('');
  const [results, setResults] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const fileRef = useRef(null);

  const entryCount = useMemo(() => parseEntries(entries).length, [entries]);
  const overLimit = entryCount > MAX_ENTRIES;

  const flash = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(null), 2500);
  };

  const handleCheck = async () => {
    if (loading) return;
    if (entryCount === 0) {
      setError('Please enter at least one CIN or LLPIN.');
      return;
    }
    if (overLimit) {
      setError(`Too many entries. The limit is ${MAX_ENTRIES} per check (you have ${entryCount}).`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/validate`, { entries: parseEntries(entries) });
      setResults(response.data);
      setFilter('all');
    } catch (err) {
      if (err.response) {
        setError(err.response.data?.error || 'The server could not process this request.');
      } else {
        setError('Cannot reach the server. Check that the backend is running and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleCheck();
    }
  };

  const handleClear = () => {
    setEntries('');
    setResults(null);
    setError(null);
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setError('That file is too large. Please upload a .txt or .csv under 1 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const lines = parseEntries(String(reader.result)).filter((l) => !/^(input|cin|llpin|entry)$/i.test(l));
      setEntries(lines.join('\n'));
      setError(null);
      flash(`Loaded ${lines.length} entries from ${file.name}`);
    };
    reader.onerror = () => setError('Could not read that file.');
    reader.readAsText(file);
  };

  const rows = results?.results || [];
  const visibleRows = rows.filter((r) => (filter === 'all' ? true : filter === 'valid' ? r.valid : !r.valid));

  const describe = (r) => {
    if (!r.valid) return r.error;
    const parts = [r.listedStatus !== 'N/A' ? r.listedStatus : null, r.companyClass].filter(Boolean);
    return parts.join(' · ');
  };

  const copyResults = async () => {
    const header = ['Input', 'Status', 'Type', 'State', 'Year', 'Company', 'Details'];
    const lines = visibleRows.map((r) => [
      r.input, r.valid ? 'Valid' : 'Invalid', r.type || '', r.state || '', r.year || '',
      r.companyInfo || '', describe(r) || '',
    ].join('\t'));
    try {
      await navigator.clipboard.writeText([header.join('\t'), ...lines].join('\n'));
      flash('Copied. Paste straight into Excel or Sheets.');
    } catch {
      setError('Copy was blocked by the browser. Use Download CSV instead.');
    }
  };

  const downloadResults = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['Input', 'Status', 'Type', 'State', 'Year', 'Company', 'Details'];
    const lines = visibleRows.map((r) => [
      r.input, r.valid ? 'Valid' : 'Invalid', r.type || '', r.state || '', r.year || '',
      r.companyInfo || '', describe(r) || '',
    ].map(esc).join(','));
    const blob = new Blob(['﻿' + [header.join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cin-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = results?.summary;

  return (
    <div className="checker-wrapper">
      <div className="checker-container">
        <div className="checker-header">
          <h1>CIN & LLPIN Checker</h1>
          <p>One per line, or separated by commas. Spaces and lowercase are fine.</p>
        </div>

        <div className="checker-grid">
          <div className="input-section glass-card">
            <div className="input-header">Your list</div>
            <div className="input-label">Paste CINs or LLPINs</div>
            <textarea
              className="glass-input"
              placeholder={'L65110DL1999PTC099999\nU67890MH2010PLC123456\nAAA-1234'}
              value={entries}
              onChange={(e) => setEntries(e.target.value)}
              onKeyDown={handleKeyDown}
              rows="10"
              spellCheck="false"
              aria-label="CINs or LLPINs, one per line"
            />
            <div className="input-meta">
              <span className={`entry-count${overLimit ? ' over-limit' : ''}`}>
                {entryCount} / {MAX_ENTRIES} entries
              </span>
              <span className="input-tip">Tip: Ctrl + Enter to check</span>
            </div>

            <div className="input-buttons">
              <button onClick={() => setEntries(SAMPLE)} className="btn btn-secondary btn-sm">Try sample</button>
              <button onClick={() => fileRef.current?.click()} className="btn btn-secondary btn-sm btn-icon">
                <UploadIcon size={16} /> Upload file
              </button>
              <button onClick={handleClear} className="btn btn-secondary btn-sm">Clear</button>
              <input ref={fileRef} type="file" accept=".txt,.csv,text/plain,text/csv" onChange={handleFile} hidden />
            </div>

            {error && <div className="error-banner" role="alert">{error}</div>}
            {notice && <div className="notice-banner" role="status">{notice}</div>}

            <button onClick={handleCheck} className="btn btn-primary btn-block btn-lg" disabled={loading || overLimit}>
              {loading ? 'Validating...' : 'Check Now'}
            </button>
          </div>

          <div className="results-wrapper">
            {!results ? (
              <div className="empty-state glass-card">
                <div className="empty-icon"><ListCheckIcon size={44} /></div>
                <p>Paste CINs or LLPINs and click "Check Now"</p>
              </div>
            ) : (
              <div className="results-section glass-card">
                <div className="results-top">
                  <div className="results-title">Results</div>
                  <div className="results-actions">
                    <button onClick={copyResults} className="btn btn-secondary btn-sm btn-icon">
                      <CopyIcon size={16} /> Copy
                    </button>
                    <button onClick={downloadResults} className="btn btn-secondary btn-sm btn-icon">
                      <DownloadIcon size={16} /> CSV
                    </button>
                    <button onClick={handleClear} className="btn btn-secondary btn-sm">New check</button>
                  </div>
                </div>

                <div className="summary-box">
                  <div className="summary-stat">
                    <span className="stat-label">Total</span>
                    <span className="stat-value">{summary.total}</span>
                  </div>
                  <div className="summary-stat valid">
                    <span className="stat-label">Valid</span>
                    <span className="stat-value">{summary.valid}</span>
                  </div>
                  <div className="summary-stat invalid">
                    <span className="stat-label">Need attention</span>
                    <span className="stat-value">{summary.invalid}</span>
                  </div>
                </div>

                {summary.duplicatesRemoved > 0 && (
                  <div className="notice-banner">
                    {summary.duplicatesRemoved} duplicate {summary.duplicatesRemoved === 1 ? 'entry was' : 'entries were'} removed.
                  </div>
                )}

                {summary.invalid > 0 && (
                  <div className="error-alert">
                    <span className="alert-icon"><AlertIcon size={18} /></span>
                    <span className="alert-text">
                      {summary.invalid} {summary.invalid === 1 ? 'entry needs' : 'entries need'} attention
                    </span>
                    <span className="alert-desc">Invalid entries show the reason.</span>
                  </div>
                )}

                <div className="filter-tabs" role="tablist">
                  {[['all', 'All', summary.total], ['valid', 'Valid', summary.valid], ['invalid', 'Invalid', summary.invalid]].map(
                    ([key, label, count]) => (
                      <button
                        key={key}
                        role="tab"
                        aria-selected={filter === key}
                        className={`filter-tab${filter === key ? ' active' : ''}`}
                        onClick={() => setFilter(key)}
                      >
                        {label} <span className="filter-count">{count}</span>
                      </button>
                    )
                  )}
                </div>

                <div className="table-wrapper">
                  <table className="results-table">
                    <thead>
                      <tr>
                        <th>ENTRY</th>
                        <th>STATUS</th>
                        <th>TYPE</th>
                        <th>STATE</th>
                        <th>YEAR</th>
                        <th>DETAILS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRows.map((result) => (
                        <tr key={result.input} className={result.valid ? 'row-valid' : 'row-invalid'}>
                          <td><code>{result.input}</code></td>
                          <td>
                            <span className={`status ${result.valid ? 'status-valid' : 'status-invalid'}`}>
                              {result.valid ? <CheckIcon size={14} /> : <CrossIcon size={14} />}
                              {result.valid ? 'Valid' : 'Invalid'}
                            </span>
                          </td>
                          <td><span className="badge">{result.type}</span></td>
                          <td>{result.state || '—'}</td>
                          <td>{result.year || '—'}</td>
                          <td>
                            {!result.valid ? (
                              <span className="error-reason">{result.error}</span>
                            ) : (
                              <span className="company-name">
                                {result.companyInfo && <strong>{result.companyInfo}</strong>}
                                <span className="status-info">{describe(result)}</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {visibleRows.length === 0 && <div className="no-rows">Nothing to show for this filter.</div>}
                </div>

                {summary.invalid === 0 && summary.valid > 0 && (
                  <div className="success-box">
                    <CheckIcon size={18} /> All entries are valid
                  </div>
                )}

                <p className="results-footer">
                  Saved to your <Link to="/history">History</Link>. This checks format only, not whether the company is active.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="checker-footer">
        <p>© CIN Checker. Format validation only — not legal advice or an MCA record.</p>
      </div>
    </div>
  );
}

export default Checker;
