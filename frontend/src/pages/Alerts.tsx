
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  CircleAlert,
  Clock,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react'

import {
  alertService,
  type Alert,
  type AlertCreate,
  type AlertSeverity,
  type AlertStatus,
} from '../services/alertService'

function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [actionId, setActionId] = useState<string | null>(null)

  const [form, setForm] = useState({
    title: '',
    description: '',
    severity: 'warning' as AlertSeverity,
    source: 'manual',
  })

  const loadAlerts = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const data = await alertService.getAlerts({
        limit: 100,
        search: search.trim() || undefined,
        severity: (severityFilter || undefined) as AlertSeverity | undefined,
        status: (statusFilter || undefined) as AlertStatus | undefined,
      })

      setAlerts(data)
    } catch {
      setError('Unable to load alerts. Please check that the backend is running.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [search, severityFilter, statusFilter])

  useEffect(() => {
    void loadAlerts()
  }, [loadAlerts])

  const summary = useMemo(() => ({
    total: alerts.length,
    active: alerts.filter((alert) => alert.status === 'active').length,
    critical: alerts.filter((alert) => alert.severity === 'critical').length,
    resolved: alerts.filter((alert) => alert.status === 'resolved').length,
  }), [alerts])

  const handleCreateAlert = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const payload: AlertCreate = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      severity: form.severity,
      source: form.source.trim() || 'manual',
    }

    try {
      setSubmitting(true)
      setError('')
      await alertService.createAlert(payload)
      setShowCreateModal(false)
      setForm({
        title: '',
        description: '',
        severity: 'warning',
        source: 'manual',
      })
      await loadAlerts(true)
    } catch {
      setError('Unable to create the alert. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusChange = async (
    alert: Alert,
    status: AlertStatus,
  ) => {
    try {
      setActionId(alert.id)
      setError('')
      await alertService.updateAlertStatus(alert.id, status)
      await loadAlerts(true)
    } catch {
      setError(`Unable to update "${alert.title}". Please try again.`)
    } finally {
      setActionId(null)
    }
  }

  const handleDelete = async (alert: Alert) => {
    if (!window.confirm(`Delete alert "${alert.title}"?`)) return

    try {
      setActionId(alert.id)
      setError('')
      await alertService.deleteAlert(alert.id)
      await loadAlerts(true)
    } catch {
      setError(`Unable to delete "${alert.title}". Please try again.`)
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

  const getSeverityIcon = (severity: AlertSeverity) => {
    if (severity === 'critical') return <ShieldAlert size={16} />
    if (severity === 'warning') return <AlertTriangle size={16} />
    return <Bell size={16} />
  }

  return (
    <div className="page-content alerts-page">
      <div className="alerts-heading">
        <div>
          <div className="alerts-title-row">
            <h1>Alerts</h1>
            <span className="alerts-live-indicator">
              <span />
              LIVE DATA
            </span>
          </div>
          <p>Monitor, acknowledge, and manage network alerts.</p>
        </div>

        <div className="alerts-heading-actions">
          <button
            className="alerts-refresh-button"
            onClick={() => void loadAlerts(true)}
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
            Create Alert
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
            <Activity size={19} />
          </div>
          <div>
            <span>Total Alerts</span>
            <strong>{loading ? '—' : summary.total}</strong>
          </div>
        </div>

        <div className="alerts-summary-card">
          <div className="alerts-summary-icon red">
            <ShieldAlert size={19} />
          </div>
          <div>
            <span>Critical Alerts</span>
            <strong>{loading ? '—' : summary.critical}</strong>
          </div>
        </div>

        <div className="alerts-summary-card">
          <div className="alerts-summary-icon orange">
            <Clock size={19} />
          </div>
          <div>
            <span>Active Alerts</span>
            <strong>{loading ? '—' : summary.active}</strong>
          </div>
        </div>

        <div className="alerts-summary-card">
          <div className="alerts-summary-icon green">
            <CheckCircle2 size={19} />
          </div>
          <div>
            <span>Resolved Alerts</span>
            <strong>{loading ? '—' : summary.resolved}</strong>
          </div>
        </div>
      </div>

      <section className="alerts-management-panel">
        <div className="alerts-panel-heading">
          <div>
            <h2>Alert Management</h2>
            <p>Review and manage alerts generated by the network system.</p>
          </div>
          <span className="alerts-count">{alerts.length} alerts</span>
        </div>

        <div className="alerts-toolbar">
          <div className="alerts-search">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search alerts..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={severityFilter}
            onChange={(event) => setSeverityFilter(event.target.value)}
          >
            <option value="">All Severities</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="info">Info</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        <div className="table-wrapper alerts-table-wrapper">
          <table className="devices-table alerts-table">
            <thead>
              <tr>
                <th>ALERT</th>
                <th>SEVERITY</th>
                <th>STATUS</th>
                <th>SOURCE</th>
                <th>CREATED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="alerts-empty">
                    Loading alerts...
                  </td>
                </tr>
              ) : alerts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="alerts-empty">
                    <Bell size={22} />
                    <strong>No alerts found</strong>
                    <span>Try changing your filters or create a new alert.</span>
                  </td>
                </tr>
              ) : (
                alerts.map((alert) => (
                  <tr key={alert.id}>
                    <td className="alerts-name-cell">
                      <div className={`alert-icon ${alert.severity}`}>
                        {getSeverityIcon(alert.severity)}
                      </div>
                      <div>
                        <strong>{alert.title}</strong>
                        <span>{alert.description || 'No description provided'}</span>
                      </div>
                    </td>

                    <td>
                      <span className={`severity ${alert.severity}`}>
                        {alert.severity}
                      </span>
                    </td>

                    <td>
                      <span className={`alert-status ${alert.status}`}>
                        <i />
                        {alert.status}
                      </span>
                    </td>

                    <td>{alert.source}</td>
                    <td className="alerts-date-cell">{formatDate(alert.created_at)}</td>

                    <td>
                      <div className="alerts-row-actions">
                        {alert.status === 'active' && (
                          <button
                            className="alerts-action-button acknowledge"
                            disabled={actionId === alert.id}
                            onClick={() => void handleStatusChange(alert, 'acknowledged')}
                          >
                            Acknowledge
                          </button>
                        )}

                        {alert.status === 'acknowledged' && (
                          <button
                            className="alerts-action-button resolve"
                            disabled={actionId === alert.id}
                            onClick={() => void handleStatusChange(alert, 'resolved')}
                          >
                            Resolve
                          </button>
                        )}

                        {alert.status === 'resolved' && (
                          <span className="alerts-completed">
                            <CheckCircle2 size={14} />
                            Completed
                          </span>
                        )}

                        <button
                          className="alerts-delete-button"
                          title="Delete alert"
                          disabled={actionId === alert.id}
                          onClick={() => void handleDelete(alert)}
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
                <h2>Create Alert</h2>
                <p>Add a new network alert to the monitoring system.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowCreateModal(false)}
                type="button"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateAlert}>
              <div className="alerts-form-group">
                <label htmlFor="alert-title">Alert Title *</label>
                <input
                  id="alert-title"
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="e.g. High CPU Usage"
                  minLength={2}
                  maxLength={200}
                  required
                />
              </div>

              <div className="alerts-form-group">
                <label htmlFor="alert-description">Description</label>
                <textarea
                  id="alert-description"
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  placeholder="Describe the alert..."
                  rows={4}
                />
              </div>

              <div className="alerts-form-row">
                <div className="alerts-form-group">
                  <label htmlFor="alert-severity">Severity *</label>
                  <select
                    id="alert-severity"
                    value={form.severity}
                    onChange={(event) => setForm({
                      ...form,
                      severity: event.target.value as AlertSeverity,
                    })}
                  >
                    <option value="critical">Critical</option>
                    <option value="warning">Warning</option>
                    <option value="info">Info</option>
                  </select>
                </div>

                <div className="alerts-form-group">
                  <label htmlFor="alert-source">Source</label>
                  <input
                    id="alert-source"
                    value={form.source}
                    onChange={(event) => setForm({ ...form, source: event.target.value })}
                    placeholder="manual"
                    maxLength={100}
                  />
                </div>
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
                  {submitting ? 'Creating...' : 'Create Alert'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Alerts
