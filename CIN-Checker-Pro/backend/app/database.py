import os
import sqlite3
from contextlib import contextmanager

DB_PATH = os.environ.get('DB_PATH') or os.path.join(os.path.dirname(__file__), 'cin_checker.db')


@contextmanager
def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    with get_conn() as conn:
        conn.execute('''
            CREATE TABLE IF NOT EXISTS validation_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                input TEXT NOT NULL,
                valid BOOLEAN NOT NULL,
                type TEXT,
                state TEXT,
                year TEXT,
                company_info TEXT,
                error TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        conn.execute('CREATE INDEX IF NOT EXISTS idx_history_created ON validation_history (created_at DESC)')


def save_validations(results):
    rows = [
        (
            r.get('input'), bool(r.get('valid')), r.get('type'), r.get('state'),
            r.get('year'), r.get('companyInfo'), r.get('error'),
        )
        for r in results
    ]
    with get_conn() as conn:
        conn.executemany(
            'INSERT INTO validation_history (input, valid, type, state, year, company_info, error) '
            'VALUES (?, ?, ?, ?, ?, ?, ?)',
            rows,
        )


def get_all_history(q=None, status=None, limit=None):
    sql = 'SELECT * FROM validation_history WHERE 1=1'
    params = []

    if q:
        like = f'%{q}%'
        sql += ' AND (input LIKE ? OR company_info LIKE ? OR state LIKE ? OR error LIKE ?)'
        params += [like, like, like, like]
    if status == 'valid':
        sql += ' AND valid = 1'
    elif status == 'invalid':
        sql += ' AND valid = 0'

    sql += ' ORDER BY created_at DESC, id DESC'
    if limit:
        sql += ' LIMIT ?'
        params.append(int(limit))

    with get_conn() as conn:
        rows = conn.execute(sql, params).fetchall()

    history = []
    for row in rows:
        item = dict(row)
        item['valid'] = bool(item['valid'])
        item['created_at'] = item['created_at'].replace(' ', 'T') + 'Z'
        history.append(item)
    return history


def get_stats():
    with get_conn() as conn:
        row = conn.execute(
            'SELECT COUNT(*) AS total, COALESCE(SUM(valid), 0) AS valid FROM validation_history'
        ).fetchone()
    return {'total': row['total'], 'valid': row['valid'], 'invalid': row['total'] - row['valid']}


def delete_entry(entry_id):
    with get_conn() as conn:
        cur = conn.execute('DELETE FROM validation_history WHERE id = ?', (entry_id,))
        return cur.rowcount > 0


def clear_history():
    with get_conn() as conn:
        conn.execute('DELETE FROM validation_history')
