#!/usr/bin/env python3
"""
Quick script to generate mock PZEM data for ENERGIA dashboard testing
"""
import requests
import sys

# Generate mock data by calling the backend endpoint
try:
    print("🔄 Generating mock PZEM data...")
    response = requests.post("http://localhost:5000/api/generate-mock-data?num_readings=50")
    
    if response.status_code == 200:
        data = response.json()
        print("✅ Mock data generated successfully!")
        print(f"   Devices created: {data['devices_created']}")
        print(f"   Total readings: {data['total_readings']}")
        print(f"   {data['message']}")
        print("\n📊 Open the dashboard at: http://localhost:8081")
        print("📈 View API docs at: http://localhost:5000/docs")
    else:
        print(f"❌ Error generating mock data: {response.status_code}")
        print(response.text)
        sys.exit(1)
        
except Exception as e:
    print(f"❌ Error connecting to backend: {e}")
    print("   Make sure the backend is running at http://localhost:5000")
    sys.exit(1)
