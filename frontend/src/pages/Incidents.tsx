import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Activity,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Clock,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react'

import {
  incidentService,
  type Incident,
  type IncidentCreate,
  type IncidentPriority,
  type IncidentStatus,
} from '../services/incidentService'

function Incidents() {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)

  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as IncidentPriority,
    assigned_to: '',
    source: 'manual',
  })

  const loadIncidents = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const data = await incidentService.getIncidents({
        limit: 100,
        search: search.trim() || undefined,
        priority: (priorityFilter || undefined) as IncidentPriority | undefined,
        status: (statusFilter || undefined) as IncidentStatus | undefined,
      })

      setIncidents(data)
    } catch {
      setError('Unable to load incidents. Please check that the backend is running.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [search, priorityFilter, statusFilter])

  useEffect(() => {
    void loadIncidents()
  }, [loadIncidents])

  const summary = useMemo(() => ({
    total: incidents.length,
    critical: incidents.filter((incident) => incident.priority === 'critical').length,
    active: incidents.filter(
      (incident) => incident.status === 'open' || incident.status === 'investigating',
    ).length,
    resolved: incidents.filter(
      (incident) => incident.status === 'resolved' || incident.status === 'closed',
    ).length,
  }), [incidents])

  const handleCreateIncident = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const payload: IncidentCreate = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      priority: form.priority,
      assigned_to: form.assigned_to.trim() || null,
      source: form.source.trim() || 'manual',
    }

    try {
      setSubmitting(true)
      setError('')
      await incidentService.createIncident(payload)
      setShowCreateModal(false)
      setForm({
        title: '',
        description: '',
        priority: 'medium',
        assigned_to: '',
        source: 'manual',
      })
      await loadIncidents(true)
    } catch {
      setError('Unable to create the incident. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusChange = async (
    incident: Incident,
    status: IncidentStatus,
  ) => {
    try {
      setActionId(incident.id)
      setError('')
      await incidentService.updateIncident(incident.id, { status })
      await loadIncidents(true)
    } catch {
      setError(`Unable to update "${incident.title}". Please try again.`)
    } finally {
      setActionId(null)
    }
  }

  const handleDelete = async (incident: Incident) => {
    if (!window.confirm(`Delete incident "${incident.title}"?`)) return

    try {
      setActionId(incident.id)
      setError('')
      await incidentService.deleteIncident(incident.id)
      await loadIncidents(true)
    } catch {
      setError(`Unable to delete "${incident.title}". Please try again.`)
    } finally {
      setActionId(null)
    }
  }

  const formatDate = (value: string) => {
    return new Date(value).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="page-content alerts-page incidents-page">
      <div className="alerts-heading">
        <div>
          <div className="alerts-title-row">
            <h1>Incidents</h1>
            <span className="alerts-live-indicator">
              <span />
              LIVE DATA
            </span>
          </div>
          <p>Track, investigate, and resolve network incidents.</p>
        </div>

        <div className="alerts-heading-actions">
          <button
            className="alerts-refresh-button"
            onClick={() => void loadIncidents(true)}
            disabled={refreshing || loading}
          >
            <RefreshCw size={15} className={refreshing ? 'spin' : ''} />
            Refresh
          </button>

          <button
            className="alerts-create-button"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={16} />
            Create Incident
          </button>
        </div>
      </div>

      {error && (
        <div className="alerts-error">
          <CircleAlert size={16} />
          {error}
        </div>
      )}

      <div className="alerts-summary-grid">
        <div className="alerts-summary-card">
          <div className="alerts-summary-icon blue">
            <ClipboardList size={19} />
          </div>
          <div>
            <span>Total Incidents</span>
            <strong>{loading ? '�' : summary.total}</strong>
          </div>
        </div>

        <div className="alerts-summary-card">
          <div className="alerts-summary-icon red">
            <ShieldAlert size={19} />
          </div>
          <div>
            <span>Critical Incidents</span>
            <strong>{loading ? '�' : summary.critical}</strong>
          </div>
        </div>

        <div className="alerts-summary-card">
          <div className="alerts-summary-icon orange">
            <Clock size={19} />
          </div>
          <div>
            <span>Active Incidents</span>
            <strong>{loading ? '�' : summary.active}</strong>
          </div>
        </div>

        <div className="alerts-summary-card">
          <div className="alerts-summary-icon green">
            <CheckCircle2 size={19} />
          </div>
          <div>
            <span>Resolved Incidents</span>
            <strong>{loading ? '�' : summary.resolved}</strong>
          </div>
        </div>
      </div>

      <section className="alerts-management-panel">
        <div className="alerts-panel-heading">
          <div>
            <h2>Incident Management</h2>
            <p>Review incidents and manage their investigation lifecycle.</p>
          </div>
          <span className="alerts-count">{incidents.length} incidents</span>
        </div>

        <div className="alerts-toolbar">
          <div className="alerts-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search incidents..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div className="table-wrapper alerts-table-wrapper">
          <table className="devices-table alerts-table incidents-table">
            <thead>
              <tr>
                <th>INCIDENT</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>ASSIGNED TO</th>
                <th>CREATED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="alerts-empty">
                    Loading incidents...
                  </td>
                </tr>
              ) : incidents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="alerts-empty">
                    <ClipboardList size={22} />
                    <strong>No incidents found</strong>
                    <span>Try changing your filters or create a new incident.</span>
                  </td>
                </tr>
              ) : (
                incidents.map((incident) => (
                  <tr key={incident.id}>
                    <td className="alerts-name-cell">
                      <div className={`alert-icon ${incident.priority}`}>
                        <Activity size={16} />
                      </div>
                      <div>
                        <strong>{incident.title}</strong>
                        <span>{incident.description || 'No description provided'}</span>
                      </div>
                    </td>

                    <td>
                      <span className={`severity ${incident.priority}`}>
                        {incident.priority}
                      </span>
                    </td>

                    <td>
                      <select
                        className={`incident-status-select ${incident.status}`}
                        value={incident.status}
                        disabled={actionId === incident.id}
                        onChange={(event) => void handleStatusChange(
                          incident,
                          event.target.value as IncidentStatus,
                        )}
                        aria-label={`Change status for ${incident.title}`}
                      >
                        <option value="open">Open</option>
                        <option value="investigating">Investigating</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>

                    <td>{incident.assigned_to || 'Unassigned'}</td>
                    <td className="alerts-date-cell">{formatDate(incident.created_at)}</td>

                    <td>
                      <div className="alerts-row-actions">
                        {(incident.status === 'resolved' || incident.status === 'closed') && (
                          <span className="alerts-completed">
                            <CheckCircle2 size={14} />
                            Completed
                          </span>
                        )}

                        <button
                          className="alerts-delete-button"
                          title="Delete incident"
                          aria-label={`Delete ${incident.title}`}
                          disabled={actionId === incident.id}
                          onClick={() => void handleDelete(incident)}
                        >
                          <X size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showCreateModal && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowCreateModal(false)
            }
          }}
        >
          <div className="device-modal alerts-modal">
            <div className="modal-header">
              <div>
                <h2>Create Incident</h2>
                <p>Record a network incident for investigation and tracking.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowCreateModal(false)}
                type="button"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateIncident}>
              <div className="alerts-form-group">
                <label htmlFor="incident-title">Incident Title *</label>
                <input
                  id="incident-title"
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="e.g. Core Router Connectivity Failure"
                  minLength={3}
                  maxLength={200}
                  required
                />
              </div>

              <div className="alerts-form-group">
                <label htmlFor="incident-description">Description</label>
                <textarea
                  id="incident-description"
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  placeholder="Describe the incident and its impact..."
                  rows={4}
                />
              </div>

              <div className="alerts-form-row">
                <div className="alerts-form-group">
                  <label htmlFor="incident-priority">Priority *</label>
                  <select
                    id="incident-priority"
                    value={form.priority}
                    onChange={(event) => setForm({
                      ...form,
                      priority: event.target.value as IncidentPriority,
                    })}
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div className="alerts-form-group">
                  <label htmlFor="incident-assignee">Assigned To</label>
                  <input
                    id="incident-assignee"
                    value={form.assigned_to}
                    onChange={(event) => setForm({ ...form, assigned_to: event.target.value })}
                    placeholder="e.g. Network Operations"
                    maxLength={100}
                  />
                </div>
              </div>

              <div className="alerts-form-group">
                <label htmlFor="incident-source">Source</label>
                <input
                  id="incident-source"
                  value={form.source}
                  onChange={(event) => setForm({ ...form, source: event.target.value })}
                  placeholder="manual"
                  maxLength={100}
                />
              </div>

              <div className="alerts-modal-actions">
                <button
                  type="button"
                  className="alerts-cancel-button"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="alerts-create-button"
                  disabled={submitting}
                >
                  <Plus size={15} />
                  {submitting ? 'Creating...' : 'Create Incident'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Incidents
