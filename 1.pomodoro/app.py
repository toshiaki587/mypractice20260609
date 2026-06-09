"""
Pomodoro Timer Application - Main Entry Point
"""
import os
from flask import Flask, render_template
from config import config


def create_app(config_name='development'):
    """
    Application factory function
    
    Args:
        config_name (str): Configuration name (development, testing, production)
        
    Returns:
        Flask: Configured Flask application instance
    """
    app = Flask(__name__)
    
    # Load configuration
    config_obj = config.get(config_name, config['default'])
    app.config.from_object(config_obj)
    
    # Register blueprints (to be added in future steps)
    
    # Routes
    @app.route('/')
    def index():
        """Main page"""
        return render_template('index.html')
    
    @app.route('/health')
    def health():
        """Health check endpoint"""
        return {'status': 'ok'}, 200
    
    return app


if __name__ == '__main__':
    app = create_app(os.environ.get('FLASK_ENV', 'development'))
    app.run(debug=app.config['DEBUG'], host='0.0.0.0', port=5000)
