import sqlite3
import os

db_path = 'db.sqlite3'
result_file = 'verify_result.txt'

if not os.path.exists(db_path):
    with open(result_file, 'w') as f:
        f.write(f"Error: {db_path} not found.\n")
else:
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='communication_communication';")
        table = cursor.fetchone()
        with open(result_file, 'w') as f:
            if table:
                f.write("SUCCESS: communication_communication exists.\n")
            else:
                f.write("FAILURE: communication_communication does NOT exist.\n")
        conn.close()
    except Exception as e:
        with open(result_file, 'w') as f:
            f.write(f"Error checking database: {str(e)}\n")
