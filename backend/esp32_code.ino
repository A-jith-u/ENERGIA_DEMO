/*
 * ENERGIA - ESP32 Sensor Node
 * GEC Idukki Energy Management System
 * 
 * This code reads voltage, current, and power factor from sensors
 * and sends data to the Flask backend every 30 seconds.
 * 
 * Hardware Setup:
 * - ESP32 Development Board
 * - ZMPT101B Voltage Sensor (or similar)
 * - ACS712 Current Sensor (or similar)
 * - Power Factor measurement circuit
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// ============== CONFIGURATION ==============
// WiFi credentials - UPDATE THESE!
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// Flask server address - UPDATE WITH YOUR PC's IP!
// Find your PC's IP: Windows: ipconfig | Linux/Mac: ifconfig
const char* SERVER_URL = "http://192.168.1.100:5000/api/sensor-data";

// Device ID - UNIQUE FOR EACH ESP32!
const char* DEVICE_ID = "ESP32-LAB-001";

// Update interval (milliseconds)
const unsigned long UPDATE_INTERVAL = 30000;  // 30 seconds

// Sensor pins - UPDATE BASED ON YOUR WIRING!
const int VOLTAGE_PIN = 34;   // Analog pin for voltage sensor
const int CURRENT_PIN = 35;   // Analog pin for current sensor
const int PF_PIN = 32;        // Pin for power factor (if applicable)

// Calibration values - CALIBRATE FOR YOUR SENSORS!
const float VOLTAGE_CALIBRATION = 0.5;   // Adjust based on your voltage sensor
const float CURRENT_CALIBRATION = 0.066; // Adjust based on your current sensor (e.g., ACS712-30A)
const float VOLTAGE_OFFSET = 1.65;       // Mid-point voltage for AC measurement
const float CURRENT_OFFSET = 2.5;        // Mid-point for current sensor

// ============== GLOBAL VARIABLES ==============
unsigned long lastSendTime = 0;

// ============== SETUP ==============
void setup() {
  Serial.begin(115200);
  delay(1000);
  
  Serial.println("\n========================================");
  Serial.println("ENERGIA - ESP32 Sensor Node");
  Serial.println("GEC Idukki Energy Management System");
  Serial.println("========================================");
  Serial.printf("Device ID: %s\n", DEVICE_ID);
  
  // Initialize pins
  pinMode(VOLTAGE_PIN, INPUT);
  pinMode(CURRENT_PIN, INPUT);
  pinMode(PF_PIN, INPUT);
  
  // Connect to WiFi
  connectWiFi();
}

// ============== MAIN LOOP ==============
void loop() {
  // Check WiFi connection
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi disconnected! Reconnecting...");
    connectWiFi();
  }
  
  // Send data every UPDATE_INTERVAL
  if (millis() - lastSendTime >= UPDATE_INTERVAL) {
    // Read sensor values
    float voltage = readVoltage();
    float current = readCurrent();
    float powerFactor = readPowerFactor();
    
    // Print readings
    Serial.println("\n--- Sensor Readings ---");
    Serial.printf("Voltage: %.2f V\n", voltage);
    Serial.printf("Current: %.2f A\n", current);
    Serial.printf("Power Factor: %.3f\n", powerFactor);
    Serial.printf("Power: %.2f W\n", voltage * current * powerFactor);
    
    // Send to server
    sendData(voltage, current, powerFactor);
    
    lastSendTime = millis();
  }
  
  delay(100);  // Small delay to prevent CPU hogging
}

// ============== WIFI CONNECTION ==============
void connectWiFi() {
  Serial.printf("Connecting to WiFi: %s", WIFI_SSID);
  
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi Connected!");
    Serial.printf("IP Address: %s\n", WiFi.localIP().toString().c_str());
  } else {
    Serial.println("\nWiFi Connection Failed!");
    Serial.println("Retrying in 5 seconds...");
    delay(5000);
    ESP.restart();
  }
}

// ============== SENSOR READING FUNCTIONS ==============

float readVoltage() {
  /*
   * Read RMS voltage from ZMPT101B or similar voltage sensor
   * This is a simplified version - for accurate AC measurement,
   * you need to sample multiple points and calculate RMS
   */
  
  float sum = 0;
  int sampleCount = 1000;
  
  for (int i = 0; i < sampleCount; i++) {
    int rawValue = analogRead(VOLTAGE_PIN);
    float voltage = (rawValue / 4095.0) * 3.3;  // Convert to voltage (ESP32 12-bit ADC)
    float centered = voltage - VOLTAGE_OFFSET;   // Center around zero
    sum += centered * centered;                   // Square for RMS
    delayMicroseconds(200);                       // ~50Hz sampling
  }
  
  float rms = sqrt(sum / sampleCount);
  float actualVoltage = rms * VOLTAGE_CALIBRATION * 230.0;  // Scale to actual voltage
  
  // Clamp to reasonable range
  if (actualVoltage < 0) actualVoltage = 0;
  if (actualVoltage > 300) actualVoltage = 300;
  
  return actualVoltage;
}

float readCurrent() {
  /*
   * Read RMS current from ACS712 or similar current sensor
   * Similar RMS calculation as voltage
   */
  
  float sum = 0;
  int sampleCount = 1000;
  
  for (int i = 0; i < sampleCount; i++) {
    int rawValue = analogRead(CURRENT_PIN);
    float voltage = (rawValue / 4095.0) * 3.3;
    float centered = voltage - CURRENT_OFFSET;
    float current = centered / CURRENT_CALIBRATION;  // Convert to current
    sum += current * current;
    delayMicroseconds(200);
  }
  
  float rms = sqrt(sum / sampleCount);
  
  // Clamp to reasonable range
  if (rms < 0.1) rms = 0;  // Ignore noise below 0.1A
  if (rms > 50) rms = 50;
  
  return rms;
}

float readPowerFactor() {
  /*
   * Read power factor
   * This can be measured using zero-crossing detection
   * or a dedicated power factor IC
   * 
   * For demo purposes, returning a simulated value
   * Replace with your actual measurement code!
   */
  
  // TODO: Implement actual power factor measurement
  // For now, return a realistic value between 0.8 and 0.98
  float pf = 0.85 + (random(0, 13) / 100.0);
  return pf;
}

// ============== DATA TRANSMISSION ==============
void sendData(float voltage, float current, float powerFactor) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("Cannot send - WiFi not connected!");
    return;
  }
  
  HTTPClient http;
  
  Serial.printf("Sending to: %s\n", SERVER_URL);
  
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(10000);  // 10 second timeout
  
  // Create JSON payload
  StaticJsonDocument<200> doc;
  doc["device_id"] = DEVICE_ID;
  doc["voltage"] = voltage;
  doc["current"] = current;
  doc["power_factor"] = powerFactor;
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  Serial.printf("Payload: %s\n", jsonString.c_str());
  
  // Send POST request
  int httpResponseCode = http.POST(jsonString);
  
  if (httpResponseCode > 0) {
    String response = http.getString();
    Serial.printf("Response [%d]: %s\n", httpResponseCode, response.c_str());
    
    if (httpResponseCode == 201) {
      Serial.println("✓ Data sent successfully!");
    } else {
      Serial.println("✗ Server returned error!");
    }
  } else {
    Serial.printf("✗ HTTP Error: %s\n", http.errorToString(httpResponseCode).c_str());
  }
  
  http.end();
}

// ============== UTILITY FUNCTIONS ==============

/*
 * For testing without actual sensors, you can use these functions
 * to generate simulated data:
 */

float simulateVoltage() {
  // Simulate voltage around 230V with small variations
  return 225.0 + random(0, 100) / 10.0;
}

float simulateCurrent() {
  // Simulate current between 1-10A
  return 1.0 + random(0, 90) / 10.0;
}

float simulatePowerFactor() {
  // Simulate power factor between 0.8 and 0.98
  return 0.80 + random(0, 18) / 100.0;
}
