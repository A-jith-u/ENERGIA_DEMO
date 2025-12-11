# ENERGIA Backend - FastAPI Server

## Quick Start

1. **Create virtual environment:**
   ```bash
   cd backend
   python -m venv venv
   ```

2. **Activate virtual environment:**
   - Windows: `venv\Scripts\activate`
   - Linux/Mac: `source venv/bin/activate`

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the server:**
   ```bash
   python app.py
   ```
   Or with uvicorn directly:
   ```bash
   uvicorn app:app --reload --host 0.0.0.0 --port 5000
   ```

The server will start at `http://localhost:5000`

## API Documentation

FastAPI provides automatic interactive docs:
- **Swagger UI**: http://localhost:5000/docs
- **ReDoc**: http://localhost:5000/redoc

## API Endpoints

### Health Check
```
GET /api/health
```

### Receive Sensor Data (ESP32 sends here)
```
POST /api/sensor-data
Content-Type: application/json

{
    "device_id": "ESP32-LAB-001",
    "voltage": 230.5,
    "current": 5.2,
    "power_factor": 0.95
}
```

### Get All Devices
```
GET /api/devices
```

### Get/Update Device
```
GET /api/devices/{device_id}
PUT /api/devices/{device_id}
```

### Get Latest Readings (per device)
```
GET /api/readings/latest
```

### Get All Readings
```
GET /api/readings
GET /api/readings?device_id=ESP32-LAB-001
GET /api/readings?limit=50
GET /api/readings?hours=24
```

### Get Statistics
```
GET /api/stats
```

### Get Device History
```
GET /api/readings/history/ESP32-LAB-001?hours=24
```

## Database

By default, uses SQLite (`energia.db` file). For PostgreSQL:

1. Install psycopg2: `pip install psycopg2-binary`
2. Set environment variable:
   ```bash
   export DATABASE_URL="postgresql://user:password@localhost/energia"
   ```

## ESP32 Integration

Your ESP32 should send HTTP POST requests to:
```
http://<YOUR_PC_IP>:5000/api/sensor-data
```

Make sure your PC and ESP32 are on the same WiFi network!
