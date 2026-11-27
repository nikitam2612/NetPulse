
import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface DeviceMonitoring {
  device_id: string
  device_name: string
  ip_address: string
  device_type: string
  status: string
  cpu_usage: number
  memory_usage: number
  bandwidth_in: number
  bandwidth_out: number
  latency: number
  packet_loss: number
  recorded_at: string | null
}

export interface MonitoringMetric {
  id: string
  device_id: string
  cpu_usage: number
  memory_usage: number
  bandwidth_in: number
  bandwidth_out: number
  latency: number
  packet_loss: number
  recorded_at: string
}

export interface GenerateMetricsResponse {
  message: string
  generated_count: number
  telemetry_source: string
}

export const monitoringService = {
  async generateMetrics(): Promise<GenerateMetricsResponse> {
    const response = await api.post<GenerateMetricsResponse>(
      '/monitoring/generate',
    )
    return response.data
  },

  async getLatestMetrics(): Promise<DeviceMonitoring[]> {
    const response = await api.get<DeviceMonitoring[]>(
      '/monitoring/latest',
    )
    return response.data
  },

  async getDeviceHistory(
    deviceId: string,
    hours = 24,
  ): Promise<MonitoringMetric[]> {
    const response = await api.get<MonitoringMetric[]>(
      `/monitoring/devices/${deviceId}/history`,
      { params: { hours } },
    )
    return response.data
  },
}
