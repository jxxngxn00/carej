# -*- coding: utf-8 -*-
from dotenv import load_dotenv

from app import create_app

load_dotenv()
app = create_app()

if __name__ == "__main__":
    app.run(port=8000, debug=True)
