"""
Add human_detected column to sensor_readings table
"""

import sqlite3
import os

DB_PATH = "energia.db"

def migrate():
    if not os.path.exists(DB_PATH):
        print(f"Database {DB_PATH} not found!")
        return
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    try:
        # Check if column already exists
        cursor.execute("PRAGMA table_info(sensor_readings)")
        columns = [col[1] for col in cursor.fetchall()]
        
        if 'human_detected' in columns:
            print("✓ Column 'human_detected' already exists")
        else:
            print("Adding 'human_detected' column...")
            cursor.execute("ALTER TABLE sensor_readings ADD COLUMN human_detected INTEGER DEFAULT NULL")
            conn.commit()
            print("✓ Column 'human_detected' added successfully")
        
        # Verify the column was added
        cursor.execute("PRAGMA table_info(sensor_readings)")
        columns = cursor.fetchall()
        print(f"\nCurrent columns in sensor_readings table:")
        for col in columns:
            print(f"  - {col[1]} ({col[2]})")
        
    except Exception as e:
        print(f"Error: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    print("="*60)
    print("Database Migration: Add human_detected column")
    print("="*60)
    migrate()
    print("="*60)
