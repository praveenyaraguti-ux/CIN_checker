from datetime import datetime, timezone
from flask import Blueprint, jsonify

health_bp = Blueprint('health', __name__)


@health_bp.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now(timezone.utc).isoformat(),
        'service': 'CIN Checker API',
        'version': '1.1.0',
    }), 200


@health_bp.route('/status', methods=['GET'])
def status():
    return jsonify({
        'service': 'CIN Checker Microservice',
        'version': '1.1.0',
        'status': 'running',
        'endpoints': {
            '/api/validate': 'POST - Validate a batch of CINs/LLPINs (max 500)',
            '/api/validate/single': 'POST - Validate one CIN/LLPIN',
            '/api/format': 'GET - Format information',
            '/api/history': 'GET - Validation history (?q=&status=valid|invalid&limit=)',
            '/api/history/export': 'GET - History as CSV',
            '/api/history/<id>': 'DELETE - Remove one history entry',
            '/api/history/clear': 'DELETE - Clear all history',
            '/api/health': 'GET - Health check',
        },
    }), 200
