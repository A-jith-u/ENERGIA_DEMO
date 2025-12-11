# ENERGIA - Complete Setup Guide for PZEM Integration

## System Overview
This is a complete IoT Energy Management System that monitors electrical parameters in real-time using:
- **PZEM-004T Module**: Measures voltage, current, power, energy, frequency, and power factor
- **ESP32**: Reads data from PZEM and sends to backend via WiFi
- **FastAPI Backend**: Receives and stores data in database
- **React Dashboard**: Displays real-time data and statistics

---

## 📋 Prerequisites

### Hardware Required
1. **ESP32 Development Board** (ESP32-DevKitC or similar)
2. **PZEM-004T AC Energy Monitor Module**
3. **USB Cable** (for programming ESP32)
4. **Jumper Wires** (Female-to-Female)
5. **Load to Monitor** (any AC appliance)

### Software Required
1. **Arduino IDE** (version 1.8.x or 2.x)
2. **Python 3.8+** (already installed)
3. **Node.js & npm** (already installed)
4. **Libraries for Arduino:**
   - ESP32 Board Support
   - PZEM004Tv30 by Jakub Mandula
   - ArduinoJson by Benoit Blanchon

---

## 🔌 Hardware Wiring

### PZEM-004T to ESP32 Connections:
```
PZEM-004T Pin    ->    ESP32 Pin
─────────────────────────────────
TX (Yellow)      ->    GPIO 16 (RX2)
RX (Green)       ->    GPIO 17 (TX2)
VCC (Red)        ->    5V
GND (Black)      ->    GND
```

### PZEM-004T AC Connections:
```
⚠️ WARNING: PZEM-004T connects to MAINS VOLTAGE (230V AC)
Only qualified personnel should handle AC connections!

1. Connect LOAD terminals to your appliance
2. Connect LINE terminals to AC mains
3. Never touch terminals when powered on
4. Use proper insulation
```

---

## 💻 Software Setup

### Step 1: Setup Arduino IDE for ESP32

1. **Install ESP32 Board Support:**
   - Open Arduino IDE
   - Go to: `File > Preferences`
   - Add to "Additional Board Manager URLs":
     ```
     https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
     ```
   - Go to: `Tools > Board > Boards Manager`
   - Search for "esp32" and install "ESP32 by Espressif Systems"

2. **Install Required Libraries:**
   - Go to: `Sketch > Include Library > Manage Libraries`
   - Search and install:
     - **PZEM004Tv30** by Jakub Mandula
     - **ArduinoJson** by Benoit Blanchon (version 6.x)

### Step 2: Get Your PC's IP Address

**On Windows:**
```powershell
ipconfig
```
Look for "IPv4 Address" under your WiFi/Ethernet adapter (e.g., 192.168.1.100)

**On Linux/Mac:**
```bash
ifconfig
```

### Step 3: Configure ESP32 Code

1. Open `backend/esp32_pzem_code.ino` in Arduino IDE
2. Update these lines with your values:

```cpp
// WiFi credentials
const char* WIFI_SSID = "YOUR_WIFI_SSID";        // Your WiFi name
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD"; // Your WiFi password

// Backend server URL
const char* SERVER_URL = "http://192.168.1.100:5000/api/sensor-data"; // Your PC's IP

// Device ID (unique for each ESP32)
const char* DEVICE_ID = "ESP32-LAB-001"; // Change for each device
```

### Step 4: Upload Code to ESP32

1. Connect ESP32 to PC via USB
2. In Arduino IDE:
   - Select: `Tools > Board > ESP32 Dev Module`
   - Select: `Tools > Port > [Your ESP32 COM Port]`
   - Click: **Upload** button (→)
3. Wait for upload to complete
4. Open Serial Monitor: `Tools > Serial Monitor` (set to 115200 baud)

---

## 🚀 Running the System

### Step 1: Start Backend Server
```powershell
cd E:\ENERGIA_DEMO\backend
python app.py
```
✓ Backend should be running on `http://localhost:5000`

### Step 2: Start Frontend Dashboard
```powershell
cd E:\ENERGIA_DEMO
npm run dev
```
✓ Frontend should be running on `http://localhost:8081`

### Step 3: Power On ESP32
- ESP32 will automatically:
  1. Connect to WiFi
  2. Read data from PZEM module
  3. Send data to backend every 30 seconds

---

## 📊 Accessing the System

### Dashboard
Open in browser: `http://localhost:8081`

You'll see:
- Real-time voltage, current, power readings
- Power factor and frequency
- Total energy consumption
- Historical data charts
- Room-wise breakdown

### API Documentation
Open in browser: `http://localhost:5000/docs`

Test endpoints:
- `/api/health` - Check if backend is running
- `/api/devices` - List all devices
- `/api/readings/latest` - Get latest readings
- `/api/stats` - Get statistics

---

## 🔍 Troubleshooting

### ESP32 Issues

**Problem: "Cannot read from PZEM module"**
- Check wiring connections
- Ensure PZEM TX -> ESP32 GPIO16
- Ensure PZEM RX -> ESP32 GPIO17
- Check 5V and GND connections
- Try swapping TX/RX if still not working

**Problem: "WiFi connection failed"**
- Verify WiFi SSID and password in code
- Ensure ESP32 and PC are on same WiFi network
- Check WiFi signal strength
- Try moving ESP32 closer to router

**Problem: "Error sending to backend"**
- Verify backend is running (`http://localhost:5000/api/health`)
- Check SERVER_URL matches your PC's IP address
- Ensure PC firewall allows port 5000
- Check if PC and ESP32 are on same network

**Problem: PZEM shows 0 for all values**
- Check if load is connected and powered on
- Ensure PZEM AC wiring is correct
- Verify PZEM module is powered (5V)

### Backend Issues

**Problem: "Port 5000 already in use"**
```powershell
# Find process using port
netstat -ano | findstr :5000

# Kill process (replace PID with actual number)
taskkill /F /PID <PID>
```

**Problem: Database errors**
- Delete `energia.db` file and restart backend
- Backend will create a fresh database

### Frontend Issues

**Problem: "No data showing on dashboard"**
- Check browser console (F12) for errors
- Verify backend is running and accessible
- Check if ESP32 is sending data (Serial Monitor)
- Look at `/api/readings/latest` endpoint

**Problem: Connection refused**
- Ensure backend URL in `src/lib/api.ts` is correct
- Default is `http://localhost:5000`

---

## 📈 Data Flow

```
PZEM-004T Module
      ↓ (UART/Serial)
ESP32 Reads Data
      ↓ (WiFi/HTTP POST)
FastAPI Backend (:5000)
      ↓ (Stores in DB)
SQLite Database
      ↑ (Fetch via API)
React Dashboard (:8081)
      ↓
User Browser
```

---

## 🔧 Customization

### Changing Update Interval
In `esp32_pzem_code.ino`:
```cpp
const unsigned long UPDATE_INTERVAL = 30000;  // Change to desired milliseconds
// 10000 = 10 seconds
// 60000 = 1 minute
```

### Adding More ESP32 Devices
1. Flash another ESP32 with the code
2. Change `DEVICE_ID` to unique value (e.g., "ESP32-LAB-002")
3. Both will send data to same backend
4. Dashboard will show all devices

### Changing Room Names
Use API or update directly in database:
```http
PUT http://localhost:5000/api/devices/ESP32-LAB-001
{
  "room_name": "Computer Lab",
  "building": "Engineering Block",
  "floor": "First Floor"
}
```

---

## 📞 Support

For issues specific to:
- **PZEM Module**: Check datasheet and verify wiring
- **ESP32**: Verify board selection and COM port
- **Backend API**: Check logs in terminal where backend is running
- **Frontend**: Check browser console (F12 -> Console tab)

---

## ⚠️ Safety Warnings

1. **AC VOLTAGE IS DANGEROUS**: Only qualified electricians should handle AC connections
2. **Never touch PZEM terminals** when connected to mains power
3. **Use proper insulation** on all AC connections
4. **Test with low power devices** first (like a lamp)
5. **Disconnect power** before making any wiring changes

---

## ✅ Quick Checklist

Before expecting data on dashboard:

- [ ] PZEM module properly wired to ESP32
- [ ] PZEM connected to AC load
- [ ] ESP32 code uploaded with correct WiFi credentials
- [ ] ESP32 Serial Monitor shows "WiFi connected"
- [ ] Backend server running on port 5000
- [ ] Frontend running on port 8081
- [ ] ESP32 and PC on same WiFi network
- [ ] ESP32 Serial Monitor shows "Response Code: 200"
- [ ] Browser shows data on dashboard

---

## 📝 Notes

- First-time ESP32 boot may take 30-60 seconds to connect
- PZEM energy counter accumulates over time (kWh)
- System stores all historical data for analysis
- Data is sent every 30 seconds by default
- Backend API is accessible from any device on network

**System is now fully functional! 🎉**
