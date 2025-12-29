import sqlite3
import os
import sys

db_path = 'db.sqlite3'

def run_sql(sql, params=()):
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute(sql, params)
        conn.commit()
        count = cursor.rowcount
        conn.close()
        return True, count
    except Exception as e:
        return False, str(e)

if not os.path.exists(db_path):
    print(f"Error: {db_path} not found.")
    sys.exit(1)

print("Starting Force Fix...")

# 1. Clear django_migrations
print("Step 1: Clearing django_migrations records for 'communication'...")
success, result = run_sql("DELETE FROM django_migrations WHERE app = 'communication';")
if success:
    print(f"  Success: Deleted {result} record(s).")
else:
    print(f"  Error: {result}")

# 2. Drop communication_communication table if it exists
print("Step 2: Dropping communication tables if they exist...")
tables = [
    'communication_communication',
    'communication_message',
    'communication_communicationtemplate',
    'communication_communicationnote',
    'communication_communicationrating'
]
for table in tables:
    success, result = run_sql(f"DROP TABLE IF EXISTS {table};")
    if success:
        print(f"  Dropped (or already gone): {table}")
    else:
        print(f"  Error dropping {table}: {result}")

print("\nForce Fix complete. Now run: python manage.py migrate communication")
