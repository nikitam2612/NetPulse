import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export type IncidentPriority = 'low' | 'medium' | 'high' | 'critical'

export type IncidentStatus =
  | 'open'
  | 'investigating'
  | 'resolved'
  | 'closed'

export interface Incident {
  id: string
  device_id: string | null
  alert_id: string | null
  title: string
  description: string | null
  priority: IncidentPriority
  status: IncidentStatus
  assigned_to: string | null
  source: string
  created_at: string
  updated_at: string
  resolved_at: string | null
}

export interface IncidentCreate {
  device_id?: string | null
  alert_id?: string | null
  title: string
  description?: string | null
  priority: IncidentPriority
  assigned_to?: string | null
  source?: string
}

export interface IncidentUpdate {
  title?: string
  description?: string | null
  priority?: IncidentPriority
  status?: IncidentStatus
  assigned_to?: string | null
}

export interface IncidentFilters {
  skip?: number
  limit?: number
  priority?: IncidentPriority
  status?: IncidentStatus
  device_id?: string
  search?: string
}

export const incidentService = {
  async getIncidents(filters: IncidentFilters = {}): Promise<Incident[]> {
    const response = await api.get<Incident[]>('/incidents', {
      params: filters,
    })
    return response.data
  },

  async getIncident(incidentId: string): Promise<Incident> {
    const response = await api.get<Incident>(`/incidents/${incidentId}`)
    return response.data
  },

  async createIncident(data: IncidentCreate): Promise<Incident> {
    const response = await api.post<Incident>('/incidents', data)
    return response.data
  },

  async updateIncident(
    incidentId: string,
    data: IncidentUpdate,
  ): Promise<Incident> {
    const response = await api.patch<Incident>(
      `/incidents/${incidentId}`,
      data,
    )
    return response.data
  },

  async deleteIncident(incidentId: string): Promise<void> {
    await api.delete(`/incidents/${incidentId}`)
  },
}
