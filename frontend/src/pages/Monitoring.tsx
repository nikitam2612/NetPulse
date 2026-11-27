
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  Cpu,
  Database,
  Gauge,
  RefreshCw,
  Server,
  Wifi,
  AlertTriangle,
} from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import {
  monitoringService,
  type DeviceMonitoring,
  type MonitoringMetric,
} from '../services/monitoringService'

function Monitoring() {
  const [devices, setDevices] = useState<DeviceMonitoring[]>([])
  const [history, setHistory] = useState<MonitoringMetric[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const selectedDevice = devices.find(
    (device) => device.device_id === selectedDeviceId,
  )

  const loadLatestMetrics = useCallback(async () => {
    const data = await monitoringService.getLatestMetrics()

    setDevices(data)

    if (data.length > 0) {
      setSelectedDeviceId((current) =>
        current && data.some((device) => device.device_id === current)
          ? current
          : data[0].device_id,
      )
    }
  }, [])

  const loadHistory = useCallback(async (deviceId: string) => {
    try {
      const data = await monitoringService.getDeviceHistory(deviceId, 24)
      setHistory(data)
    } catch {
      setHistory([])
    }
  }, [])

  const refreshMonitoring = useCallback(async () => {
    setRefreshing(true)
    setError('')

    try {
      await monitoringService.generateMetrics()
      await loadLatestMetrics()

      if (selectedDeviceId) {
        await loadHistory(selectedDeviceId)
      }
    } catch {
      setError('Unable to refresh monitoring data. Check the backend connection.')
    } finally {
      setRefreshing(false)
    }
  }, [loadLatestMetrics, loadHistory, selectedDeviceId])

  useEffect(() => {
    const initialize = async () => {
      try {
        setLoading(true)
        setError('')
        await loadLatestMetrics()
      } catch {
        setError('Unable to load monitoring data. Check the backend connection.')
      } finally {
        setLoading(false)
      }
    }

    initialize()
  }, [loadLatestMetrics])

  useEffect(() => {
    if (selectedDeviceId) {
      loadHistory(selectedDeviceId)
    }
  }, [selectedDeviceId, loadHistory])

  useEffect(() => {
    const interval = window.setInterval(() => {
      refreshMonitoring()
    }, 15000)

    return () => window.clearInterval(interval)
  }, [refreshMonitoring])

  const chartData = useMemo(
    () =>
      history.map((metric) => ({
        time: new Date(metric.recorded_at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        cpu: metric.cpu_usage,
        memory: metric.memory_usage,
        bandwidthIn: metric.bandwidth_in,
        bandwidthOut: metric.bandwidth_out,
        latency: metric.latency,
      })),
    [history],
  )

  const averageCpu = devices.length
    ? devices.reduce((sum, device) => sum + device.cpu_usage, 0) / devices.length
    : 0

  const averageMemory = devices.length
    ? devices.reduce((sum, device) => sum + device.memory_usage, 0) / devices.length
    : 0

  const onlineDevices = devices.filter(
    (device) => device.status === 'online',
  ).length

  const warningDevices = devices.filter(
    (device) => device.status === 'warning',
  ).length

  const offlineDevices = devices.filter(
    (device) => device.status === 'offline',
  ).length

  if (loading) {
    return (
      <div className="page-content monitoring-page">
        <div className="monitoring-message">
          <RefreshCw size={22} className="monitoring-spin" />
          <span>Loading network monitoring...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="page-content monitoring-page">
      <section className="monitoring-heading">
        <div>
          <span className="monitoring-eyebrow">NETWORK OPERATIONS CENTER</span>
          <h1>Network Monitoring</h1>
          <p>
            Monitor device performance, network traffic and infrastructure health.
          </p>
        </div>

        <button
          className="monitoring-refresh"
          onClick={refreshMonitoring}
          disabled={refreshing}
        >
          <RefreshCw size={15} className={refreshing ? 'monitoring-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh Metrics'}
        </button>
      </section>

      <div className="monitoring-status-bar">
        <div>
          <span className="monitoring-live-dot" />
          Monitoring active
        </div>
        <span>Simulated telemetry · Auto-refresh every 15 seconds</span>
      </div>

      {error && (
        <div className="monitoring-error">
          <AlertTriangle size={17} />
          {error}
        </div>
      )}

      <section className="monitoring-summary">
        <div className="monitoring-stat-card">
          <div className="monitoring-stat-icon blue">
            <Server size={19} />
          </div>
          <div>
            <span>Total Devices</span>
            <strong>{devices.length}</strong>
            <small>Registered devices</small>
          </div>
        </div>

        <div className="monitoring-stat-card">
          <div className="monitoring-stat-icon green">
            <Wifi size={19} />
          </div>
          <div>
            <span>Online Devices</span>
            <strong>{onlineDevices}</strong>
            <small>Operational devices</small>
          </div>
        </div>

        <div className="monitoring-stat-card">
          <div className="monitoring-stat-icon orange">
            <AlertTriangle size={19} />
          </div>
          <div>
            <span>Warning Devices</span>
            <strong>{warningDevices}</strong>
            <small>Require attention</small>
          </div>
        </div>

        <div className="monitoring-stat-card">
          <div className="monitoring-stat-icon red">
            <Activity size={19} />
          </div>
          <div>
            <span>Offline Devices</span>
            <strong>{offlineDevices}</strong>
            <small>Currently offline</small>
          </div>
        </div>
      </section>

      <section className="monitoring-section-header">
        <div>
          <h2>Performance Overview</h2>
          <p>Current infrastructure resource utilization</p>
        </div>
      </section>

      <section className="monitoring-metric-grid">
        <div className="monitoring-metric-card">
          <div className="monitoring-metric-top">
            <span>Average CPU Usage</span>
            <Cpu size={18} />
          </div>
          <strong>{averageCpu.toFixed(1)}%</strong>
          <div className="monitoring-progress">
            <div style={{ width: `${Math.min(averageCpu, 100)}%` }} />
          </div>
          <small>Across registered devices</small>
        </div>

        <div className="monitoring-metric-card">
          <div className="monitoring-metric-top">
            <span>Average Memory</span>
            <Database size={18} />
          </div>
          <strong>{averageMemory.toFixed(1)}%</strong>
          <div className="monitoring-progress memory">
            <div style={{ width: `${Math.min(averageMemory, 100)}%` }} />
          </div>
          <small>Memory utilization</small>
        </div>

        <div className="monitoring-metric-card">
          <div className="monitoring-metric-top">
            <span>Network Latency</span>
            <Gauge size={18} />
          </div>
          <strong>{selectedDevice?.latency.toFixed(2) ?? '0.00'} <small>ms</small></strong>
          <div className="monitoring-metric-caption">
            Current selected device
          </div>
        </div>

        <div className="monitoring-metric-card">
          <div className="monitoring-metric-top">
            <span>Packet Loss</span>
            <Activity size={18} />
          </div>
          <strong>{selectedDevice?.packet_loss.toFixed(2) ?? '0.00'}%</strong>
          <div className="monitoring-metric-caption">
            Current selected device
          </div>
        </div>
      </section>

      <section className="monitoring-panel">
        <div className="monitoring-panel-header">
          <div>
            <h2>Device Performance History</h2>
            <p>CPU and memory utilization over recorded samples</p>
          </div>

          <select
            value={selectedDeviceId}
            onChange={(event) => setSelectedDeviceId(event.target.value)}
            aria-label="Select monitoring device"
            className="monitoring-device-select"
          >
            {devices.map((device) => (
              <option key={device.device_id} value={device.device_id}>
                {device.device_name}
              </option>
            ))}
          </select>
        </div>

        {chartData.length > 0 ? (
          <div className="monitoring-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="cpu"
                  name="CPU Usage"
                  stroke="#3478f6"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="memory"
                  name="Memory Usage"
                  stroke="#16a37a"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="monitoring-empty">
            Historical data will appear as telemetry samples are collected.
          </div>
        )}
      </section>

      <section className="monitoring-panel">
        <div className="monitoring-panel-header">
          <div>
            <h2>Network Bandwidth</h2>
            <p>Incoming and outgoing traffic for the selected device</p>
          </div>
          <span className="monitoring-unit">Mbps</span>
        </div>

        {chartData.length > 0 ? (
          <div className="monitoring-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="bandwidthIn"
                  name="Incoming"
                  stroke="#3478f6"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="bandwidthOut"
                  name="Outgoing"
                  stroke="#e5a044"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="monitoring-empty">
            Bandwidth history will appear as telemetry samples are collected.
          </div>
        )}
      </section>

      <section className="monitoring-panel">
        <div className="monitoring-panel-header">
          <div>
            <h2>Device Monitoring Inventory</h2>
            <p>Current performance metrics for registered network devices</p>
          </div>
          <span className="monitoring-count">{devices.length} Devices</span>
        </div>

        <div className="table-wrapper">
          <table className="devices-table monitoring-table">
            <thead>
              <tr>
                <th>DEVICE</th>
                <th>IP ADDRESS</th>
                <th>STATUS</th>
                <th>CPU</th>
                <th>MEMORY</th>
                <th>LATENCY</th>
                <th>PACKET LOSS</th>
              </tr>
            </thead>
            <tbody>
              {devices.map((device) => (
                <tr key={device.device_id}>
                  <td className="device-name">{device.device_name}</td>
                  <td>{device.ip_address}</td>
                  <td>
                    <span className={`device-status ${device.status}`}>
                      <i />
                      {device.status}
                    </span>
                  </td>
                  <td>{device.cpu_usage.toFixed(1)}%</td>
                  <td>{device.memory_usage.toFixed(1)}%</td>
                  <td>{device.latency.toFixed(2)} ms</td>
                  <td>{device.packet_loss.toFixed(2)}%</td>
                </tr>
              ))}

              {devices.length === 0 && (
                <tr>
                  <td colSpan={7} className="monitoring-empty-cell">
                    No registered devices found. Add a device to begin monitoring.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="monitoring-footer">
        <span>NetPulse Network Monitoring</span>
        <span>Telemetry source: Simulated data</span>
      </footer>
    </div>
  )
}

export default Monitoring
