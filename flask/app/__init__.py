import os
from dotenv import load_dotenv
from flask import Flask
from flask_cors import CORS
from flask_caching import Cache

from .config import Config
from .routes.web import web_bp
from .routes.api import api_bp
from .routes.health import health_bp


def create_app():
    load_dotenv()
    base_dir = os.path.dirname(os.path.dirname(__file__))
    app = Flask(
        __name__,
        template_folder=os.path.join(base_dir, "templates"),
        static_folder=os.path.join(base_dir, "static"),
    )
    app.config.from_object(Config)
    app.json.ensure_ascii = False

    # extensions
    CORS(app)
    Cache(app, config={"CACHE_TYPE": app.config["CACHE_TYPE"]})

    app.register_blueprint(web_bp)
    app.register_blueprint(api_bp, url_prefix="/api")
    app.register_blueprint(health_bp, url_prefix="/health")

    return app
