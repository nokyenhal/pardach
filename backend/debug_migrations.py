import sqlite3
import os

db_path = 'db.sqlite3'
result_file = 'debug_migration_result.txt'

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
        
        # Check django_migrations
        log("Checking django_migrations table for 'communication':")
        cursor.execute("SELECT id, app, name, applied FROM django_migrations WHERE app = 'communication';")
        rows = cursor.fetchall()
        if rows:
            for row in rows:
                log(f"- ID: {row[0]}, App: {row[1]}, Name: {row[2]}, Applied: {row[3]}")
        else:
            log("- No migration records found for 'communication'.")
            
        # Check if table exists
        log("\nChecking for 'communication_communication' table:")
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='communication_communication';")
        table = cursor.fetchone()
        if table:
            log("- Table exists.")
        else:
            log("- Table DOES NOT exist.")
            
        # List all tables starting with communication
        log("\nTables starting with 'communication':")
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE 'communication%';")
        tables = cursor.fetchall()
        for t in tables:
            log(f"- {t[0]}")
            
        conn.close()
    except Exception as e:
        log(f"Error: {str(e)}")
