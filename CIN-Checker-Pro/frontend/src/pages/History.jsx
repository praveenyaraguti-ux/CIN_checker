import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import './History.css';
import { API_BASE_URL } from '../api';
import {
  DownloadIcon, TrashIcon, CheckIcon, CrossIcon, ClockIcon, SearchIcon,
} from '../components/Icons';

const formatDate = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });

function History() {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ total: 0, valid: 0, invalid: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(t);
  }, [query]);

  const flash = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(null), 2500);
  };

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (debouncedQuery) params.q = debouncedQuery;
      if (status !== 'all') params.status = status;
      const response = await axios.get(`${API_BASE_URL}/history`, { params });
      setHistory(response.data.history || []);
      setStats(response.data.stats || { total: 0, valid: 0, invalid: 0 });
      setError(null);
    } catch (err) {
      setError(
        err.response
          ? 'The server could not load your history.'
          : 'Cannot reach the server. Check that the backend is running.'
      );
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, status]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const downloadCSV = async () => {
    try {
      const params = {};
      if (debouncedQuery) params.q = debouncedQuery;
      if (status !== 'all') params.status = status;
      const { data } = await axios.get(`${API_BASE_URL}/history/export`, { params });
      const blob = new Blob(['﻿' + data.csv], { type: 'text/csv;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = data.filename;
      a.click();
      window.URL.revokeObjectURL(url);
      flash(`Downloaded ${data.count} ${data.count === 1 ? 'row' : 'rows'}.`);
    } catch {
      setError('Failed to download the CSV. Please try again.');
    }
  };

  const clearHistory = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/history/clear`);
      setConfirmClear(false);
      flash('History cleared.');
      fetchHistory();
    } catch {
      setError('Failed to clear history.');
    }
  };

  const deleteOne = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/history/${id}`);
      fetchHistory();
    } catch {
      setError('Failed to delete that entry.');
    }
  };

  const hasFilters = Boolean(debouncedQuery) || status !== 'all';
  const isEmptyAll = !loading && !error && stats.total === 0;

  return (
    <div className="history-wrapper">
      <div className="history-container">
        <div className="history-header">
          <h1>Validation History</h1>
          <p>View your past CIN and LLPIN validations</p>
        </div>

        {error && (
          <div className="error-message" role="alert">
            {error} <button className="link-btn" onClick={fetchHistory}>Retry</button>
          </div>
        )}
        {notice && <div className="notice-message" role="status">{notice}</div>}

        {isEmptyAll ? (
          <div className="empty-state glass-card">
            <div className="empty-icon"><ClockIcon size={56} /></div>
            <p>No validation history yet</p>
            <p className="empty-subtext">Every check you run will be saved here.</p>
          </div>
        ) : (
          !error && (
            <>
              <div className="history-toolbar">
                <div className="search-box">
                  <SearchIcon size={16} />
                  <input
                    type="search"
                    placeholder="Search CIN, company, state or error"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search history"
                  />
                </div>
                <div className="filter-tabs" role="tablist">
                  {[['all', 'All'], ['valid', 'Valid'], ['invalid', 'Invalid']].map(([key, label]) => (
                    <button
                      key={key}
                      role="tab"
                      aria-selected={status === key}
                      className={`filter-tab${status === key ? ' active' : ''}`}
                      onClick={() => setStatus(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="history-actions">
                  <button onClick={downloadCSV} className="btn btn-primary btn-sm btn-icon" disabled={history.length === 0}>
                    <DownloadIcon size={16} /> Download CSV
                  </button>
                  {confirmClear ? (
                    <>
                      <button onClick={clearHistory} className="btn btn-danger btn-sm btn-icon">
                        <TrashIcon size={16} /> Yes, clear all
                      </button>
                      <button onClick={() => setConfirmClear(false)} className="btn btn-secondary btn-sm">Cancel</button>
                    </>
                  ) : (
                    <button onClick={() => setConfirmClear(true)} className="btn btn-secondary btn-sm btn-icon">
                      <TrashIcon size={16} /> Clear History
                    </button>
                  )}
                </div>
              </div>

              <div className="history-stats">
                <p>Total: <strong>{stats.total}</strong></p>
                <p>Valid: <strong className="valid">{stats.valid}</strong></p>
                <p>Invalid: <strong className="invalid">{stats.invalid}</strong></p>
                {hasFilters && <p>Showing: <strong>{history.length}</strong></p>}
              </div>

              {loading ? (
                <div className="loading">Loading history...</div>
              ) : history.length === 0 ? (
                <div className="empty-state glass-card">
                  <p>No entries match your search.</p>
                </div>
              ) : (
                <div className="history-table-wrapper glass-card">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Entry</th>
                        <th>Status</th>
                        <th>Type</th>
                        <th>State</th>
                        <th>Year</th>
                        <th>Details</th>
                        <th>Checked</th>
                        <th aria-label="Actions"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((item) => (
                        <tr key={item.id} className={item.valid ? 'valid-row' : 'invalid-row'}>
                          <td><code>{item.input}</code></td>
                          <td>
                            <span className={`status ${item.valid ? 'status-valid' : 'status-invalid'}`}>
                              {item.valid ? <CheckIcon size={14} /> : <CrossIcon size={14} />}
                              {item.valid ? 'Valid' : 'Invalid'}
                            </span>
                          </td>
                          <td>{item.type || '—'}</td>
                          <td>{item.state || '—'}</td>
                          <td>{item.year || '—'}</td>
                          <td className={item.valid ? '' : 'error-text'}>
                            {item.valid ? item.company_info || '—' : item.error}
                          </td>
                          <td className="date">{formatDate(item.created_at)}</td>
                          <td>
                            <button
                              className="icon-btn"
                              onClick={() => deleteOne(item.id)}
                              title="Delete this entry"
                              aria-label={`Delete ${item.input}`}
                            >
                              <TrashIcon size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )
        )}
      </div>
    </div>
  );
}

export default History;
