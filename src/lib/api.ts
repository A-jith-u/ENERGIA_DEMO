/**
 * ENERGIA API Client
 * Connects to Flask backend running locally
 */

// Flask backend URL - change this if running on different host/port
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface Device {
  id: number;
  device_id: string;
  room_name: string;
  building: string;
  floor: string;
  is_active: boolean;
  last_seen: string | null;
  created_at: string;
}

export interface SensorReading {
  id: number;
  device_id: string;
  voltage: number;
  current: number;
  power_factor: number;
  power: number;
  human_detected?: number | null;
  created_at: string;
}

export interface DeviceWithReading {
  device: Device;
  reading: SensorReading | null;
}

export interface Stats {
  total_devices: number;
  active_devices: number;
  total_power: number;
  average_voltage: number;
  average_current: number;
  average_power_factor: number;
  peak_power_today: number;
  readings_last_hour: number;
}

// API Functions
export async function fetchDevices(): Promise<Device[]> {
  const response = await fetch(`${API_BASE_URL}/api/devices`);
  if (!response.ok) throw new Error('Failed to fetch devices');
  return response.json();
}

export async function fetchLatestReadings(): Promise<DeviceWithReading[]> {
  const response = await fetch(`${API_BASE_URL}/api/readings/latest`);
  if (!response.ok) throw new Error('Failed to fetch readings');
  return response.json();
}

export async function fetchReadings(params?: {
  device_id?: string;
  limit?: number;
  hours?: number;
}): Promise<SensorReading[]> {
  const queryParams = new URLSearchParams();
  if (params?.device_id) queryParams.set('device_id', params.device_id);
  if (params?.limit) queryParams.set('limit', params.limit.toString());
  if (params?.hours) queryParams.set('hours', params.hours.toString());
  
  const url = `${API_BASE_URL}/api/readings${queryParams.toString() ? `?${queryParams}` : ''}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch readings');
  return response.json();
}

export async function fetchStats(): Promise<Stats> {
  const response = await fetch(`${API_BASE_URL}/api/stats`);
  if (!response.ok) throw new Error('Failed to fetch stats');
  return response.json();
}

export async function fetchDeviceHistory(deviceId: string, hours = 24): Promise<SensorReading[]> {
  const response = await fetch(`${API_BASE_URL}/api/readings/history/${deviceId}?hours=${hours}`);
  if (!response.ok) throw new Error('Failed to fetch device history');
  return response.json();
}

export async function updateDevice(deviceId: string, data: Partial<Device>): Promise<Device> {
  const response = await fetch(`${API_BASE_URL}/api/devices/${deviceId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update device');
  return response.json();
}

export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    return response.ok;
  } catch {
    return false;
  }
}

export interface Alert {
  device_id: string;
  room_name: string;
  building: string;
  floor: string;
  power: number;
  voltage: number;
  current: number;
  timestamp: string;
  message: string;
}

export interface AlertsResponse {
  alert_count: number;
  alerts: Alert[];
  timestamp: string;
}

export async function fetchAlerts(): Promise<AlertsResponse> {
  const response = await fetch(`${API_BASE_URL}/api/alerts`);
  if (!response.ok) throw new Error('Failed to fetch alerts');
  return response.json();
}
