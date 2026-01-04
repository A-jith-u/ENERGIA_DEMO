"""
Check database tables and display stored data
"""

from sqlalchemy import create_engine, Column, String, Float, Boolean, DateTime, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from datetime import datetime

# Database setup
DATABASE_URL = os.environ.get('DATABASE_URL', 'sqlite:///./energia.db')
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Device(Base):
    __tablename__ = "devices"
    
    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String, unique=True, index=True, nullable=False)
    room_name = Column(String, nullable=False)
    building = Column(String, default="Main Block")
    floor = Column(String, default="Ground Floor")
    is_active = Column(Boolean, default=True)
    last_seen = Column(DateTime)
    created_at = Column(DateTime)

class SensorReading(Base):
    __tablename__ = "sensor_readings"
    
    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String, index=True, nullable=False)
    voltage = Column(Float, nullable=False)
    current = Column(Float, nullable=False)
    power_factor = Column(Float, nullable=False)
    power = Column(Float, nullable=False)
    energy = Column(Float, default=0)
    frequency = Column(Float, default=50.0)
    created_at = Column(DateTime)

def check_database():
    db = SessionLocal()
    try:
        print("="*80)
        print("DEVICES TABLE")
        print("="*80)
        
        devices = db.query(Device).all()
        print(f"\nTotal Devices: {len(devices)}\n")
        
        for device in devices:
            print(f"ID: {device.id}")
            print(f"Device ID: {device.device_id}")
            print(f"Room: {device.room_name}")
            print(f"Building: {device.building}, Floor: {device.floor}")
            print(f"Active: {device.is_active}")
            print(f"Last Seen: {device.last_seen}")
            print(f"Created: {device.created_at}")
            print("-" * 80)
        
        print("\n" + "="*80)
        print("SENSOR READINGS TABLE")
        print("="*80)
        
        total_readings = db.query(SensorReading).count()
        print(f"\nTotal Readings: {total_readings}\n")
        
        # Show latest 10 readings
        latest_readings = db.query(SensorReading).order_by(
            SensorReading.created_at.desc()
        ).limit(10).all()
        
        print("Latest 10 Readings:")
        print("-" * 80)
        
        for reading in latest_readings:
            print(f"ID: {reading.id} | Device: {reading.device_id}")
            print(f"  Voltage: {reading.voltage:.2f}V | Current: {reading.current:.2f}A")
            print(f"  Power: {reading.power:.2f}W | Power Factor: {reading.power_factor:.2f}")
            print(f"  Energy: {reading.energy:.2f}kWh | Frequency: {reading.frequency:.2f}Hz")
            print(f"  Time: {reading.created_at}")
            print("-" * 80)
        
        # Show readings per device
        print("\n" + "="*80)
        print("READINGS COUNT PER DEVICE")
        print("="*80 + "\n")
        
        for device in devices:
            count = db.query(SensorReading).filter(
                SensorReading.device_id == device.device_id
            ).count()
            print(f"{device.device_id} ({device.room_name}): {count} readings")
        
        # Show time range of data
        print("\n" + "="*80)
        print("DATA TIME RANGE")
        print("="*80 + "\n")
        
        oldest = db.query(SensorReading).order_by(
            SensorReading.created_at.asc()
        ).first()
        newest = db.query(SensorReading).order_by(
            SensorReading.created_at.desc()
        ).first()
        
        if oldest and newest:
            print(f"Oldest Reading: {oldest.created_at}")
            print(f"Newest Reading: {newest.created_at}")
            duration = newest.created_at - oldest.created_at
            print(f"Data Span: {duration}")
        else:
            print("No readings in database")
        
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    print("\n" + "="*80)
    print("ENERGIA DATABASE INSPECTOR")
    print("="*80 + "\n")
    
    check_database()
    
    print("\n" + "="*80)
    print("Database Check Complete!")
    print("="*80 + "\n")
