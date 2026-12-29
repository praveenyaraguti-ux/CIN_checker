import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()


def create_app():
    app = Flask(__name__)

    origins = os.environ.get('CORS_ORIGINS', '*')
    CORS(app, origins=[o.strip() for o in origins.split(',')] if origins != '*' else '*')

    from app.database import init_db
    init_db()

    from app.routes.validation import validation_bp
    from app.routes.health import health_bp
    from app.routes.history import history_bp

    app.register_blueprint(validation_bp, url_prefix='/api')
    app.register_blueprint(health_bp, url_prefix='/api')
    app.register_blueprint(history_bp, url_prefix='/api/history')

    @app.errorhandler(404)
    def not_found(_):
        return jsonify({'success': False, 'error': 'Endpoint not found', 'code': 'NOT_FOUND'}), 404

    @app.errorhandler(405)
    def method_not_allowed(_):
        return jsonify({'success': False, 'error': 'Method not allowed', 'code': 'METHOD_NOT_ALLOWED'}), 405

    @app.errorhandler(500)
    def server_error(_):
        return jsonify({'success': False, 'error': 'Internal server error', 'code': 'SERVER_ERROR'}), 500

    return app
