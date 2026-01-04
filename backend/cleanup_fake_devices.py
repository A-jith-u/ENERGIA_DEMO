"""
Clean up fake/inactive devices from the database
Keeps only devices that have sent real data (last_seen is not null)
"""

from sqlalchemy import create_engine, Column, String, Float, Boolean, DateTime, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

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

def cleanup():
    db = SessionLocal()
    try:
        # Find inactive devices (never sent data)
        inactive_devices = db.query(Device).filter(Device.last_seen == None).all()
        
        if not inactive_devices:
            print("No inactive devices found. Database is clean!")
            return
        
        print(f"Found {len(inactive_devices)} inactive devices:")
        for device in inactive_devices:
            print(f"  - {device.device_id} ({device.room_name})")
        
        # Delete their readings
        print("\nDeleting readings from inactive devices...")
        for device in inactive_devices:
            deleted_readings = db.query(SensorReading).filter(
                SensorReading.device_id == device.device_id
            ).delete()
            if deleted_readings > 0:
                print(f"  - Deleted {deleted_readings} readings from {device.device_id}")
        
        # Delete the devices
        print("\nDeleting inactive devices...")
        deleted_count = db.query(Device).filter(Device.last_seen == None).delete()
        db.commit()
        
        print(f"\n✓ Successfully removed {deleted_count} inactive devices!")
        
        # Show remaining devices
        active_devices = db.query(Device).all()
        print(f"\nRemaining devices ({len(active_devices)}):")
        for device in active_devices:
            print(f"  - {device.device_id} ({device.room_name}) - Last seen: {device.last_seen}")
        
    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("="*60)
    print("ENERGIA - Database Cleanup Utility")
    print("="*60)
    print("This will remove all devices that have never sent data.\n")
    
    cleanup()
    
    print("\n" + "="*60)
    print("Cleanup complete!")
    print("="*60)
