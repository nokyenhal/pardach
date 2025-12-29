import sqlite3
import os

db_path = 'db.sqlite3'

try:
    print(f"Connecting to {db_path}...")
    # Use a short timeout of 2 seconds
    conn = sqlite3.connect(db_path, timeout=2)
    cursor = conn.cursor()
    print("Executing query...")
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' LIMIT 1;")
    res = cursor.fetchone()
    print(f"Success: {res}")
    conn.close()
except sqlite3.OperationalError as e:
    print(f"Database Error (possibly locked): {e}")
except Exception as e:
    print(f"Error: {e}")
