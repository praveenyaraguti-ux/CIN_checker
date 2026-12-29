import re
from flask import Blueprint, request, jsonify
from app.validators.cin_validator import validate_entry, normalize
from app.database import save_validations

validation_bp = Blueprint('validation', __name__)

MAX_BATCH = 500


def _error(message, code, status):
    return jsonify({'success': False, 'error': message, 'code': code}), status


@validation_bp.route('/validate', methods=['POST'])
def validate_entries():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return _error('Request body must be JSON.', 'INVALID_REQUEST', 400)

    entries = data.get('entries')
    if isinstance(entries, str):
        entries = re.split(r'[\n,;\t]+', entries)
    if not isinstance(entries, list):
        return _error('Provide "entries" as a list.', 'INVALID_REQUEST', 400)

    seen = set()
    cleaned = []
    duplicates = 0
    for raw in entries:
        entry = normalize(raw)
        if not entry:
            continue
        if entry in seen:
            duplicates += 1
            continue
        seen.add(entry)
        cleaned.append(entry)

    if not cleaned:
        return _error('Enter at least one CIN or LLPIN.', 'NO_ENTRIES', 400)
    if len(cleaned) > MAX_BATCH:
        return _error(f'Too many entries ({len(cleaned)}). The limit is {MAX_BATCH} per check.', 'TOO_MANY_ENTRIES', 413)

    results = [validate_entry(entry) for entry in cleaned]

    try:
        save_validations(results)
    except Exception as exc:
        print(f'Database save error: {exc}')

    valid_count = sum(1 for r in results if r['valid'])
    return jsonify({
        'success': True,
        'results': results,
        'summary': {
            'total': len(results),
            'valid': valid_count,
            'invalid': len(results) - valid_count,
            'duplicatesRemoved': duplicates,
        },
    }), 200


@validation_bp.route('/validate/single', methods=['POST'])
def validate_single():
    data = request.get_json(silent=True)
    entry = normalize(data.get('entry') if isinstance(data, dict) else '')
    if not entry:
        return _error('Entry is required.', 'MISSING_ENTRY', 400)

    result = validate_entry(entry)
    try:
        save_validations([result])
    except Exception as exc:
        print(f'Database save error: {exc}')
    return jsonify({'success': True, 'result': result}), 200


@validation_bp.route('/format', methods=['GET'])
def get_format_info():
    return jsonify({
        'success': True,
        'cin': {
            'length': 21,
            'format': '1 letter + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits',
            'example': 'L65110DL1999PTC099999',
            'breakdown': {
                'position_1': 'Listing status (L = listed, U = unlisted)',
                'position_2_6': 'Industry code (5 digits)',
                'position_7_8': 'State code (2 letters)',
                'position_9_12': 'Year of incorporation (4 digits)',
                'position_13_15': 'Company class (PLC, PTC, OPC, ...)',
                'position_16_21': 'Registration number (6 digits)',
            },
        },
        'llpin': {'length': 8, 'format': '3 letters + hyphen + 4 digits', 'example': 'AAA-1234'},
        'limits': {'maxBatch': MAX_BATCH},
    }), 200
