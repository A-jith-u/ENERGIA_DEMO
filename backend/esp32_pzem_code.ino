/*
 * ENERGIA - ESP32 with PZEM-004T Module
 * GEC Idukki Energy Management System
 * 
 * This code reads voltage, current, power, energy, frequency, and power factor
 * from PZEM-004T module and sends data to the backend API.
 * 
 * Hardware Setup:
 * - ESP32 Development Board
 * - PZEM-004T AC Energy Monitor Module
 * 
 * Wiring:
 * PZEM-004T -> ESP32
 * TX (Yellow) -> GPIO 16 (RX2)
 * RX (Green)  -> GPIO 17 (TX2)
 * VCC         -> 5V
 * GND         -> GND
 * 
 * Libraries Required:
 * - PZEM004Tv30 by Jakub Mandula (Install from Arduino Library Manager)
 * - ArduinoJson by Benoit Blanchon (Install from Arduino Library Manager)
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <PZEM004Tv30.h>

// ============== CONFIGURATION ==============
// WiFi credentials - UPDATE THESE!
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// Backend server address - UPDATE WITH YOUR PC's IP!
// Find your PC's IP: Windows CMD -> ipconfig
// Look for "IPv4 Address" under your active network adapter
const char* SERVER_URL = "http://192.168.1.100:5000/api/sensor-data";

// Device ID - UNIQUE FOR EACH ESP32!
const char* DEVICE_ID = "ESP32-LAB-001";

// Update interval (milliseconds)
const unsigned long UPDATE_INTERVAL = 30000;  // 30 seconds (adjust as needed)

// LED Pin (built-in LED for status indication)
const int LED_PIN = 2;

// ============== PZEM SETUP ==============
// Using Hardware Serial 2 on ESP32 (GPIO 16-RX, GPIO 17-TX)
PZEM004Tv30 pzem(Serial2, 16, 17);

// ============== GLOBAL VARIABLES ==============
unsigned long lastSendTime = 0;
bool wifiConnected = false;

// ============== SETUP ==============
void setup() {
  Serial.begin(115200);
  pinMode(LED_PIN, OUTPUT);
  
  Serial.println("\n\n");
  Serial.println("==================================");
  Serial.println("ENERGIA - ESP32 PZEM Energy Monitor");
  Serial.println("GEC Idukki - IoT Energy Management");
  Serial.println("==================================");
  
  // Connect to WiFi
  connectWiFi();
  
  // Test PZEM connection
  Serial.println("\nTesting PZEM module...");
  delay(1000);
  
  float voltage = pzem.voltage();
  if (!isnan(voltage)) {
    Serial.println("✓ PZEM module connected successfully!");
    Serial.print("  Voltage: ");
    Serial.print(voltage);
    Serial.println(" V");
  } else {
    Serial.println("✗ WARNING: Cannot read from PZEM module!");
    Serial.println("  Check wiring:");
    Serial.println("  - PZEM TX -> ESP32 GPIO16");
    Serial.println("  - PZEM RX -> ESP32 GPIO17");
    Serial.println("  - PZEM VCC -> 5V");
    Serial.println("  - PZEM GND -> GND");
  }
  
  Serial.println("\nStarting data collection...\n");
}

// ============== MAIN LOOP ==============
void loop() {
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    wifiConnected = false;
    digitalWrite(LED_PIN, LOW);
    Serial.println("WiFi disconnected! Reconnecting...");
    connectWiFi();
  } else {
    wifiConnected = true;
  }
  
  // Send data every UPDATE_INTERVAL
  if (millis() - lastSendTime >= UPDATE_INTERVAL) {
    lastSendTime = millis();
    
    // Blink LED to show activity
    digitalWrite(LED_PIN, HIGH);
    
    // Read data from PZEM and send
    readAndSendData();
    
    digitalWrite(LED_PIN, LOW);
  }
  
  delay(100);
}

// ============== WIFI CONNECTION ==============
void connectWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);
  
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✓ WiFi connected!");
    Serial.print("  IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("  Signal Strength: ");
    Serial.print(WiFi.RSSI());
    Serial.println(" dBm");
    wifiConnected = true;
  } else {
    Serial.println("\n✗ WiFi connection failed!");
    Serial.println("  Check SSID and password in code");
    wifiConnected = false;
  }
}

// ============== READ AND SEND DATA ==============
void readAndSendData() {
  Serial.println("\n--- Reading PZEM Data ---");
  
  // Read all parameters from PZEM
  float voltage = pzem.voltage();
  float current = pzem.current();
  float power = pzem.power();
  float energy = pzem.energy();
  float frequency = pzem.frequency();
  float powerFactor = pzem.pf();
  
  // Display readings
  Serial.println("Sensor Readings:");
  
  if (!isnan(voltage)) {
    Serial.print("  Voltage:      ");
    Serial.print(voltage, 2);
    Serial.println(" V");
  } else {
    Serial.println("  Voltage:      Error reading");
    voltage = 0;
  }
  
  if (!isnan(current)) {
    Serial.print("  Current:      ");
    Serial.print(current, 3);
    Serial.println(" A");
  } else {
    Serial.println("  Current:      Error reading");
    current = 0;
  }
  
  if (!isnan(power)) {
    Serial.print("  Power:        ");
    Serial.print(power, 2);
    Serial.println(" W");
  } else {
    Serial.println("  Power:        Error reading");
    power = 0;
  }
  
  if (!isnan(energy)) {
    Serial.print("  Energy:       ");
    Serial.print(energy, 3);
    Serial.println(" kWh");
  } else {
    Serial.println("  Energy:       Error reading");
    energy = 0;
  }
  
  if (!isnan(frequency)) {
    Serial.print("  Frequency:    ");
    Serial.print(frequency, 1);
    Serial.println(" Hz");
  } else {
    Serial.println("  Frequency:    Error reading");
    frequency = 50.0;
  }
  
  if (!isnan(powerFactor)) {
    Serial.print("  Power Factor: ");
    Serial.println(powerFactor, 2);
  } else {
    Serial.println("  Power Factor: Error reading");
    powerFactor = 0;
  }
  
  // Check if WiFi is connected
  if (!wifiConnected) {
    Serial.println("\n✗ Cannot send data - WiFi not connected");
    return;
  }
  
  // Send data to backend
  sendToBackend(voltage, current, power, energy, frequency, powerFactor);
}

// ============== SEND TO BACKEND ==============
void sendToBackend(float voltage, float current, float power, float energy, float frequency, float powerFactor) {
  HTTPClient http;
  
  Serial.println("\nSending to Backend:");
  Serial.print("  URL: ");
  Serial.println(SERVER_URL);
  
  // Create JSON payload
  StaticJsonDocument<256> jsonDoc;
  jsonDoc["device_id"] = DEVICE_ID;
  jsonDoc["voltage"] = voltage;
  jsonDoc["current"] = current;
  jsonDoc["power"] = power;
  jsonDoc["energy"] = energy;
  jsonDoc["frequency"] = frequency;
  jsonDoc["power_factor"] = powerFactor;
  
  String jsonString;
  serializeJson(jsonDoc, jsonString);
  
  Serial.print("  Payload: ");
  Serial.println(jsonString);
  
  // Send HTTP POST request
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");
  
  int httpResponseCode = http.POST(jsonString);
  
  if (httpResponseCode > 0) {
    Serial.print("✓ Response Code: ");
    Serial.println(httpResponseCode);
    
    String response = http.getString();
    Serial.print("  Response: ");
    Serial.println(response);
  } else {
    Serial.print("✗ Error Code: ");
    Serial.println(httpResponseCode);
    Serial.println("  Possible issues:");
    Serial.println("  - Check if backend server is running");
    Serial.println("  - Verify SERVER_URL matches your PC's IP");
    Serial.println("  - Check firewall settings");
  }
  
  http.end();
}
