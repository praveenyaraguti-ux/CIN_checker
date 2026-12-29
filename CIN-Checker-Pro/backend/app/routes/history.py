import csv
import io
from datetime import datetime, timezone

from flask import Blueprint, jsonify, request
from app.database import get_all_history, get_stats, delete_entry, clear_history

history_bp = Blueprint('history', __name__)


def _filters():
    q = (request.args.get('q') or '').strip() or None
    status = request.args.get('status')
    if status not in ('valid', 'invalid'):
        status = None
    return q, status


def _server_error(exc):
    return jsonify({'success': False, 'error': str(exc)}), 500


@history_bp.route('', methods=['GET'])
def get_history():
    try:
        q, status = _filters()
        limit = request.args.get('limit', type=int)
        history = get_all_history(q=q, status=status, limit=limit)
        return jsonify({
            'success': True,
            'count': len(history),
            'history': history,
            'stats': get_stats(),
        })
    except Exception as exc:
        return _server_error(exc)


@history_bp.route('/export', methods=['GET'])
def export_history():
    try:
        q, status = _filters()
        history = get_all_history(q=q, status=status)

        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(['Input', 'Valid', 'Type', 'State', 'Year', 'Company', 'Error', 'Checked On'])
        for row in history:
            checked = datetime.fromisoformat(row['created_at'].replace('Z', '+00:00')).astimezone()
            writer.writerow([
                row['input'],
                'Yes' if row['valid'] else 'No',
                row['type'] or '-',
                row['state'] or '-',
                row['year'] or '-',
                row['company_info'] or '-',
                row['error'] or '-',
                checked.strftime('%d-%b-%Y %I:%M %p'),
            ])

        stamp = datetime.now(timezone.utc).astimezone().strftime('%Y%m%d-%H%M%S')
        return jsonify({
            'success': True,
            'csv': output.getvalue(),
            'filename': f'cin-history-{stamp}.csv',
            'count': len(history),
        })
    except Exception as exc:
        return _server_error(exc)


@history_bp.route('/clear', methods=['DELETE'])
def clear():
    try:
        clear_history()
        return jsonify({'success': True, 'message': 'History cleared'})
    except Exception as exc:
        return _server_error(exc)


@history_bp.route('/<int:entry_id>', methods=['DELETE'])
def delete_one(entry_id):
    try:
        if not delete_entry(entry_id):
            return jsonify({'success': False, 'error': 'Entry not found'}), 404
        return jsonify({'success': True})
    except Exception as exc:
        return _server_error(exc)
