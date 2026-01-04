"""
Test script to send sensor data with human detection to the backend
This simulates ESP32 sending data with camera detection
"""

import requests
import time

API_URL = "http://localhost:5000/api/sensor-data"

def send_data(device_id, voltage, current, power, human_detected):
    """Send sensor data to backend"""
    data = {
        "device_id": device_id,
        "voltage": voltage,
        "current": current,
        "power_factor": 0.95,
        "power": power,
        "energy": 50.0,
        "frequency": 50.0,
        "human_detected": human_detected
    }
    
    try:
        response = requests.post(API_URL, json=data)
        if response.status_code == 200:
            result = response.json()
            print(f"✓ Data sent successfully")
            print(f"  Device: {device_id}")
            print(f"  Power: {power}W")
            print(f"  Human Detected: {'Yes' if human_detected == 1 else 'No'}")
            if result.get('alert'):
                print(f"  🚨 ALERT: {result.get('alert_message')}")
            print()
            return True
        else:
            print(f"✗ Error: {response.status_code}")
            print(f"  {response.text}")
            return False
    except Exception as e:
        print(f"✗ Exception: {e}")
        return False

if __name__ == "__main__":
    print("="*60)
    print("ENERGIA - Human Detection Alert Test")
    print("="*60)
    print()
    
    device_id = "ESP32-CS-C201"
    
    # Scenario 1: Human present, power consumption (Normal)
    print("Scenario 1: Human present with power consumption")
    print("-" * 60)
    send_data(device_id, 230.0, 5.0, 1150.0, human_detected=1)
    time.sleep(2)
    
    # Scenario 2: No human, high power consumption (ALERT!)
    print("Scenario 2: No human but high power consumption")
    print("-" * 60)
    send_data(device_id, 230.0, 4.5, 1035.0, human_detected=0)
    time.sleep(2)
    
    # Scenario 3: No human, low power (OK - standby)
    print("Scenario 3: No human with low standby power")
    print("-" * 60)
    send_data(device_id, 230.0, 0.02, 5.0, human_detected=0)
    time.sleep(2)
    
    # Scenario 4: Human returns, power consumption (Normal)
    print("Scenario 4: Human returns, power consumption")
    print("-" * 60)
    send_data(device_id, 230.0, 4.8, 1104.0, human_detected=1)
    
    print("="*60)
    print("Test completed!")
    print("Check the dashboard at http://localhost:5173 for alerts")
    print("="*60)
