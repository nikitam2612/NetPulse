
import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export type DeviceType =
  | 'router'
  | 'switch'
  | 'firewall'
  | 'server'
  | 'access_point'

export type DeviceStatus =
  | 'online'
  | 'warning'
  | 'offline'
  | 'maintenance'

export interface Device {
  id: string
  name: string
  ip_address: string
  device_type: DeviceType
  vendor: string | null
  model: string | null
  location: string | null
  status: DeviceStatus
  description: string | null
  last_seen_at: string | null
  created_at: string
  updated_at: string
}

export interface DeviceCreate {
  name: string
  ip_address: string
  device_type: DeviceType
  vendor?: string | null
  model?: string | null
  location?: string | null
  status?: DeviceStatus
  description?: string | null
}

export interface DeviceUpdate {
  name?: string
  ip_address?: string
  device_type?: DeviceType
  vendor?: string | null
  model?: string | null
  location?: string | null
  status?: DeviceStatus
  description?: string | null
}

export const deviceService = {
  async getDevices(): Promise<Device[]> {
    const response = await api.get<Device[]>('/devices')
    return response.data
  },

  async getDevice(deviceId: string): Promise<Device> {
    const response = await api.get<Device>(`/devices/${deviceId}`)
    return response.data
  },

  async createDevice(deviceData: DeviceCreate): Promise<Device> {
    const response = await api.post<Device>('/devices', deviceData)
    return response.data
  },

  async updateDevice(
    deviceId: string,
    deviceData: DeviceUpdate,
  ): Promise<Device> {
    const response = await api.put<Device>(
      `/devices/${deviceId}`,
      deviceData,
    )
    return response.data
  },

  async deleteDevice(deviceId: string): Promise<void> {
    await api.delete(`/devices/${deviceId}`)
  },
}
