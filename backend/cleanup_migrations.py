import sqlite3
import os

db_path = 'db.sqlite3'
result_file = 'cleanup_migration_result.txt'

def log(msg):
    with open(result_file, 'a', encoding='utf-8') as f:
        f.write(msg + '\n')

if os.path.exists(result_file):
    os.remove(result_file)

if not os.path.exists(db_path):
    log(f"Error: {db_path} not found.")
else:
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Delete communication records from django_migrations
        log("Deleting migration records for 'communication' app...")
        cursor.execute("DELETE FROM django_migrations WHERE app = 'communication';")
        deleted_count = cursor.rowcount
        conn.commit()
        log(f"Deleted {deleted_count} record(s).")
        
        # Double check if any table already exists
        log("\nChecking for existing communication tables to drop if necessary...")
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'communication%';")
        tables = cursor.fetchall()
        for t in tables:
            table_name = t[0]
            log(f"Dropping table {table_name}...")
            cursor.execute(f"DROP TABLE IF EXISTS {table_name};")
        
        conn.commit()
        log("Cleanup complete.")
        conn.close()
    except Exception as e:
        log(f"Error during cleanup: {str(e)}")
