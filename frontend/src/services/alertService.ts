
import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export type AlertSeverity = 'critical' | 'warning' | 'info'

export type AlertStatus = 'active' | 'acknowledged' | 'resolved'

export interface Alert {
  id: string
  device_id: string | null
  title: string
  description: string | null
  severity: AlertSeverity
  status: AlertStatus
  source: string
  created_at: string
  acknowledged_at: string | null
  resolved_at: string | null
}

export interface AlertCreate {
  device_id?: string | null
  title: string
  description?: string | null
  severity: AlertSeverity
  source?: string
}

export interface AlertFilters {
  skip?: number
  limit?: number
  severity?: AlertSeverity
  status?: AlertStatus
  search?: string
}

export const alertService = {
  async getAlerts(filters: AlertFilters = {}): Promise<Alert[]> {
    const response = await api.get<Alert[]>('/alerts', {
      params: filters,
    })

    return response.data
  },

  async getAlert(alertId: string): Promise<Alert> {
    const response = await api.get<Alert>(`/alerts/${alertId}`)
    return response.data
  },

  async createAlert(data: AlertCreate): Promise<Alert> {
    const response = await api.post<Alert>('/alerts', data)
    return response.data
  },

  async updateAlertStatus(
    alertId: string,
    status: AlertStatus,
  ): Promise<Alert> {
    const response = await api.patch<Alert>(
      `/alerts/${alertId}/status`,
      { status },
    )

    return response.data
  },

  async deleteAlert(alertId: string): Promise<void> {
    await api.delete(`/alerts/${alertId}`)
  },
}
