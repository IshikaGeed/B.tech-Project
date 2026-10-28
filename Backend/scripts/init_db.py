import sys
from pathlib import Path
from sqlalchemy import inspect

# Ensure Backend is in import path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from database.connection import engine, Base
import database.models  # Ensure all models are registered on Base


def init_database():
    print(f"Connecting to SQL Server and creating tables on: {engine.url.render_as_string(hide_password=True)}...")
    Base.metadata.create_all(bind=engine)

    inspector = inspect(engine)
    tables = inspector.get_table_names()
    print("Database tables initialized successfully!")
    print(f"Found {len(tables)} tables in database:")
    for table in sorted(tables):
        columns = [c["name"] for c in inspector.get_columns(table)]
        print(f"  - {table} ({len(columns)} columns: {', '.join(columns[:4])}...)")

    return tables


if __name__ == "__main__":
    init_database()
