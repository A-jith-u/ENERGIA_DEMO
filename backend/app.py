"""
ENERGIA - GEC Idukki Energy Management System
FastAPI Backend for ESP32 Sensor Data Collection

Run this locally with: python app.py
Or: uvicorn app:app --reload --host 0.0.0.0 --port 5000
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timedelta
from sqlalchemy import create_engine, Column, String, Float, Boolean, DateTime, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# Database setup
DATABASE_URL = os.environ.get('DATABASE_URL', 'sqlite:///./energia.db')
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# ============== DATABASE MODELS ==============

class Device(Base):
    __tablename__ = "devices"
    
    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String, unique=True, index=True, nullable=False)
    room_name = Column(String, nullable=False)
    building = Column(String, default="Main Block")
    floor = Column(String, default="Ground Floor")
    is_active = Column(Boolean, default=True)
    last_seen = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)

class SensorReading(Base):
    __tablename__ = "sensor_readings"
    
    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String, index=True, nullable=False)
    voltage = Column(Float, nullable=False)
    current = Column(Float, nullable=False)
    power_factor = Column(Float, nullable=False)
    power = Column(Float, nullable=False)
    energy = Column(Float, default=0)
    frequency = Column(Float, default=50.0)  # AC frequency
    human_detected = Column(Integer, default=None)  # 1 if human detected, 0 if not, None if no camera
    created_at = Column(DateTime, default=datetime.utcnow)

# Create tables
Base.metadata.create_all(bind=engine)

# ============== PYDANTIC SCHEMAS ==============

class SensorDataIn(BaseModel):
    device_id: str
    voltage: Optional[float] = Field(None, ge=0, le=500)
    current: Optional[float] = Field(None, ge=0, le=100)
    # Some firmware builds omit PF or use "pf"; accept missing/null and default later
    power_factor: Optional[float] = Field(None, ge=0, le=1, alias="pf")
    power: Optional[float] = Field(None, ge=0)  # PZEM provides this directly
    energy: Optional[float] = Field(None, ge=0)  # Total energy consumed (kWh)
    frequency: Optional[float] = Field(None, ge=0, le=100)  # AC frequency (Hz)
    human_detected: Optional[int] = Field(None, ge=0, le=1)  # 1 if human detected, 0 if not
    human_present: Optional[int] = Field(None, ge=0, le=1, alias="human_present")  # Alias for camera payloads

class DeviceOut(BaseModel):
    id: int
    device_id: str
    room_name: str
    building: str
    floor: str
    is_active: bool
    last_seen: Optional[datetime]
    created_at: datetime
    
    class Config:
        from_attributes = True

class ReadingOut(BaseModel):
    id: int
    device_id: str
    voltage: float
    current: float
    power_factor: float
    power: float
    energy: float
    human_detected: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True

class DeviceUpdate(BaseModel):
    room_name: Optional[str] = None
    building: Optional[str] = None
    floor: Optional[str] = None
    is_active: Optional[bool] = None

# ============== FASTAPI APP ==============

app = FastAPI(
    title="ENERGIA API",
    description="GEC Idukki Energy Management System API",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ============== API ENDPOINTS ==============

@app.get("/api/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "ENERGIA API", "timestamp": datetime.utcnow().isoformat()}

@app.post("/api/generate-mock-data")
def generate_mock_data(num_readings: int = 50):
    """
    Generate mock PZEM data for testing the dashboard without ESP32
    
    Parameters:
    - num_readings: Number of mock readings to generate (default: 50)
    
    Simulates data from 3 devices over time to populate the dashboard
    """
    import random
    
    print("[DEBUG] generate_mock_data called with num_readings:", num_readings)
    db = SessionLocal()
    try:
        # Define mock devices
        mock_devices = [
            {"device_id": "ESP32-LAB-001", "room_name": "Computer Lab", "building": "Engineering Block", "floor": "Ground Floor"},
            {"device_id": "ESP32-LAB-002", "room_name": "Electronics Lab", "building": "Engineering Block", "floor": "First Floor"},
            {"device_id": "ESP32-ADMIN-001", "room_name": "Admin Office", "building": "Main Block", "floor": "Second Floor"},
        ]
        
        # Create or update devices
        for mock_dev in mock_devices:
            device = db.query(Device).filter(Device.device_id == mock_dev["device_id"]).first()
            if not device:
                device = Device(
                    device_id=mock_dev["device_id"],
                    room_name=mock_dev["room_name"],
                    building=mock_dev["building"],
                    floor=mock_dev["floor"],
                    is_active=True,
                    last_seen=datetime.utcnow()
                )
                db.add(device)
        db.commit()
        
        # Generate mock readings
        readings_created = 0
        for i in range(num_readings):
            for device_info in mock_devices:
                device_id = device_info["device_id"]
                
                # Simulate realistic PZEM data with some variation
                voltage = 230 + random.uniform(-5, 5)  # 225-235V
                current = random.uniform(2, 15)  # 2-15A depending on device
                power_factor = random.uniform(0.85, 0.98)  # 85-98% PF
                power = voltage * current * power_factor
                energy = random.uniform(30, 100)  # kWh
                frequency = 50 + random.uniform(-0.2, 0.2)  # 49.8-50.2 Hz
                
                # Create reading with timestamp spread over last 2 hours
                time_offset = timedelta(minutes=int((num_readings - i - 1) * 120 / num_readings))
                timestamp = datetime.utcnow() - time_offset
                
                reading = SensorReading(
                    device_id=device_id,
                    voltage=round(voltage, 2),
                    current=round(current, 2),
                    power_factor=round(power_factor, 2),
                    power=round(power, 2),
                    energy=round(energy, 2),
                    frequency=round(frequency, 2),
                    created_at=timestamp
                )
                db.add(reading)
                readings_created += 1
        
        db.commit()
        
        print(f"[DEBUG] Successfully created {readings_created} readings")
        return {
            "success": True,
            "message": f"Generated {readings_created} mock readings across {len(mock_devices)} devices",
            "devices_created": len(mock_devices),
            "readings_per_device": num_readings,
            "total_readings": readings_created
        }
    except Exception as e:
        print(f"[ERROR] Exception in generate_mock_data: {str(e)}")
        import traceback
        traceback.print_exc()
        db.rollback()
        return {"success": False, "error": str(e)}
    finally:
        db.close()

@app.post("/api/sensor-data")
def receive_sensor_data(data: SensorDataIn):
    """
    Receive sensor data from ESP32 with PZEM module
    Expected JSON: {
        "device_id": "ESP32-LAB-001",
        "voltage": 230.5,
        "current": 5.2,
        "power_factor": 0.95,
        "power": 1150.5,
        "energy": 45.6,
        "frequency": 50.0
    }
    """
    db = SessionLocal()
    try:
        # Use power from PZEM if provided, otherwise calculate
        v = data.voltage if data.voltage is not None else 0.0
        c = data.current if data.current is not None else 0.0
        pf = data.power_factor if data.power_factor is not None else 0.95
        # If power provided, use it; otherwise calculate safely
        power = data.power if data.power is not None else (v * c * pf)
        energy = data.energy if data.energy is not None else 0
        frequency = data.frequency if data.frequency is not None else 50.0
        human_flag = data.human_detected if data.human_detected is not None else data.human_present
        
        # Check if device exists, create if not
        device = db.query(Device).filter(Device.device_id == data.device_id).first()
        if not device:
            device = Device(
                device_id=data.device_id,
                room_name=f"Room {data.device_id}",
                last_seen=datetime.utcnow()
            )
            db.add(device)
        else:
            device.last_seen = datetime.utcnow()
            device.is_active = True
        
        # Create reading
        reading = SensorReading(
            device_id=data.device_id,
            voltage=v,
            current=c,
            power_factor=pf,
            power=power,
            energy=energy,
            frequency=frequency,
            human_detected=human_flag
        )
        db.add(reading)
        db.commit()
        
        # Check for alert condition: power consumption but no human detected
        alert = False
        alert_message = None
        if data.human_detected == 0 and power > 10:  # 10W threshold to ignore standby power
            alert = True
            alert_message = f"Alert: Power consumption detected ({power:.1f}W) but no human presence in {device.room_name}"
        
        return {
            "success": True,
            "device_id": data.device_id,
            "power": round(power, 2),
            "alert": alert,
            "alert_message": alert_message,
            "timestamp": datetime.utcnow().isoformat()
        }
    finally:
        db.close()

@app.get("/api/devices", response_model=List[DeviceOut])
def get_devices():
    """Get all registered devices"""
    db = SessionLocal()
    try:
        devices = db.query(Device).all()
        return devices
    finally:
        db.close()

@app.get("/api/devices/{device_id}", response_model=DeviceOut)
def get_device(device_id: str):
    """Get a specific device"""
    db = SessionLocal()
    try:
        device = db.query(Device).filter(Device.device_id == device_id).first()
        if not device:
            raise HTTPException(status_code=404, detail="Device not found")
        return device
    finally:
        db.close()

@app.put("/api/devices/{device_id}", response_model=DeviceOut)
def update_device(device_id: str, data: DeviceUpdate):
    """Update device details (room name, building, floor)"""
    db = SessionLocal()
    try:
        device = db.query(Device).filter(Device.device_id == device_id).first()
        if not device:
            raise HTTPException(status_code=404, detail="Device not found")
        
        if data.room_name is not None:
            device.room_name = data.room_name
        if data.building is not None:
            device.building = data.building
        if data.floor is not None:
            device.floor = data.floor
        if data.is_active is not None:
            device.is_active = data.is_active
        
        db.commit()
        db.refresh(device)
        return device
    finally:
        db.close()

@app.get("/api/readings", response_model=List[ReadingOut])
def get_readings(
    device_id: Optional[str] = None,
    limit: int = Query(100, le=1000),
    hours: Optional[int] = None
):
    """Get sensor readings with optional filters"""
    db = SessionLocal()
    try:
        query = db.query(SensorReading)
        
        if device_id:
            query = query.filter(SensorReading.device_id == device_id)
        
        if hours:
            since = datetime.utcnow() - timedelta(hours=hours)
            query = query.filter(SensorReading.created_at >= since)
        
        readings = query.order_by(SensorReading.created_at.desc()).limit(limit).all()
        return readings
    finally:
        db.close()

@app.get("/api/alerts")
def get_alerts():
    """Get active alerts for rooms with consumption but no human presence"""
    db = SessionLocal()
    try:
        devices = db.query(Device).filter(Device.is_active == True).all()
        alerts = []
        
        for device in devices:
            # Get latest reading
            latest = db.query(SensorReading)\
                .filter(SensorReading.device_id == device.device_id)\
                .order_by(SensorReading.created_at.desc())\
                .first()
            
            if latest and latest.human_detected == 0 and latest.power > 10:
                alerts.append({
                    "device_id": device.device_id,
                    "room_name": device.room_name,
                    "building": device.building,
                    "floor": device.floor,
                    "power": round(latest.power, 2),
                    "voltage": round(latest.voltage, 2),
                    "current": round(latest.current, 2),
                    "timestamp": latest.created_at.isoformat(),
                    "message": f"Power consumption detected ({latest.power:.1f}W) but no human presence"
                })
        
        return {
            "alert_count": len(alerts),
            "alerts": alerts,
            "timestamp": datetime.utcnow().isoformat()
        }
    finally:
        db.close()

@app.get("/api/readings/latest")
def get_latest_readings():
    """Get the latest reading for each device"""
    db = SessionLocal()
    try:
        devices = db.query(Device).all()
        result = []
        
        for device in devices:
            latest = db.query(SensorReading)\
                .filter(SensorReading.device_id == device.device_id)\
                .order_by(SensorReading.created_at.desc())\
                .first()
            
            if latest:
                result.append({
                    "device": {
                        "device_id": device.device_id,
                        "room_name": device.room_name,
                        "building": device.building,
                        "floor": device.floor,
                        "is_active": device.is_active,
                        "last_seen": device.last_seen.isoformat() if device.last_seen else None
                    },
                    "reading": {
                        "id": latest.id,
                        "voltage": latest.voltage,
                        "current": latest.current,
                        "power_factor": latest.power_factor,
                        "power": latest.power,
                        "energy": latest.energy,
                        "frequency": latest.frequency,
                        "human_detected": latest.human_detected,
                        "created_at": latest.created_at.isoformat()
                    }
                })
        
        return result
    finally:
        db.close()

@app.get("/api/stats")
def get_stats():
    """Get summary statistics"""
    db = SessionLocal()
    try:
        devices = db.query(Device).all()
        active_count = sum(1 for d in devices if d.is_active and d.last_seen and 
                         (datetime.utcnow() - d.last_seen).seconds < 120)
        
        total_power = 0
        power_factors = []
        peak_power = 0
        
        for device in devices:
            latest = db.query(SensorReading)\
                .filter(SensorReading.device_id == device.device_id)\
                .order_by(SensorReading.created_at.desc())\
                .first()
            
            if latest:
                total_power += latest.power
                power_factors.append(latest.power_factor)
                
                # Get peak power today
                today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
                peak = db.query(SensorReading)\
                    .filter(SensorReading.device_id == device.device_id)\
                    .filter(SensorReading.created_at >= today_start)\
                    .order_by(SensorReading.power.desc())\
                    .first()
                if peak and peak.power > peak_power:
                    peak_power = peak.power
        
        avg_pf = sum(power_factors) / len(power_factors) if power_factors else 0
        
        return {
            "total_power": round(total_power, 2),
            "active_devices": active_count,
            "total_devices": len(devices),
            "average_power_factor": round(avg_pf, 3),
            "peak_power_today": round(peak_power, 2),
            "timestamp": datetime.utcnow().isoformat()
        }
    finally:
        db.close()

@app.get("/api/readings/history/{device_id}", response_model=List[ReadingOut])
def get_device_history(device_id: str, hours: int = Query(24, le=168)):
    """Get historical readings for a specific device"""
    db = SessionLocal()
    try:
        since = datetime.utcnow() - timedelta(hours=hours)
        readings = db.query(SensorReading)\
            .filter(SensorReading.device_id == device_id)\
            .filter(SensorReading.created_at >= since)\
            .order_by(SensorReading.created_at.asc())\
            .all()
        return readings
    finally:
        db.close()

@app.delete("/api/devices/cleanup-inactive")
def cleanup_inactive_devices():
    """Remove devices that have never sent data (last_seen is null)"""
    db = SessionLocal()
    try:
        # Delete devices with no activity
        inactive_devices = db.query(Device).filter(Device.last_seen == None).all()
        device_ids = [d.device_id for d in inactive_devices]
        
        # Delete their readings too
        for device_id in device_ids:
            db.query(SensorReading).filter(SensorReading.device_id == device_id).delete()
        
        # Delete the devices
        deleted_count = db.query(Device).filter(Device.last_seen == None).delete()
        db.commit()
        
        return {
            "success": True,
            "message": f"Removed {deleted_count} inactive devices",
            "removed_devices": device_ids
        }
    finally:
        db.close()

# ============== STARTUP ==============

@app.on_event("startup")
def startup_event():
    """Initialize sample devices on startup"""
    db = SessionLocal()
    try:
        if db.query(Device).count() == 0:
            sample_devices = [
                Device(device_id='ESP32-LAB-001', room_name='Computer Lab 1', building='Main Block', floor='First Floor'),
                Device(device_id='ESP32-LAB-002', room_name='Electronics Lab', building='Main Block', floor='Second Floor'),
                Device(device_id='ESP32-LIB-001', room_name='Library', building='Library Block', floor='Ground Floor'),
                Device(device_id='ESP32-ADMIN-001', room_name='Admin Office', building='Admin Block', floor='Ground Floor'),
                Device(device_id='ESP32-CLASS-001', room_name='Lecture Hall 1', building='Academic Block', floor='First Floor'),
            ]
            for device in sample_devices:
                db.add(device)
            db.commit()
            print("Sample devices created!")
    finally:
        db.close()

if __name__ == "__main__":
    import uvicorn
    print("\n" + "="*50)
    print("ENERGIA - GEC Idukki Energy Management System")
    print("="*50)
    print("Server running at: http://localhost:5000")
    print("API Docs: http://localhost:5000/docs")
    print("="*50 + "\n")
    uvicorn.run(app, host="0.0.0.0", port=5000)
