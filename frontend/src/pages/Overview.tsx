
import { useEffect, useState } from 'react'

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Server,
  Wifi,
  ArrowUpRight,
  ArrowDownRight,
  Clock3,
  MoreHorizontal,
} from 'lucide-react'

import MetricCard from '../components/dashboard/MetricCard'
import TrafficChart from '../components/dashboard/TrafficChart'
import {
  deviceService,
  type Device,
} from '../services/deviceService'

const alerts = [
  {
    title: 'High CPU utilization detected',
    device: 'Core-Router-01',
    time: '5 minutes ago',
    severity: 'Critical',
  },
  {
    title: 'Packet loss above threshold',
    device: 'Access-Point-04',
    time: '18 minutes ago',
    severity: 'Warning',
  },
  {
    title: 'Interface bandwidth approaching limit',
    device: 'Switch-Floor-02',
    time: '42 minutes ago',
    severity: 'Warning',
  },
]

export default function Overview() {
  const [devices, setDevices] = useState<Device[]>([])
  const [devicesLoading, setDevicesLoading] = useState(true)
  const [devicesError, setDevicesError] = useState<string | null>(null)

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        setDevicesLoading(true)
        setDevicesError(null)

        const data = await deviceService.getDevices()
        setDevices(data)
      } catch {
        setDevicesError(
          'Unable to load devices. Please check the backend connection.',
        )
      } finally {
        setDevicesLoading(false)
      }
    }

    void fetchDevices()
  }, [])

  const onlineDevices = devices.filter(
    (device) => device.status === 'online',
  ).length

  const warningDevices = devices.filter(
    (device) => device.status === 'warning',
  ).length

  const offlineDevices = devices.filter(
    (device) => device.status === 'offline',
  ).length

  return (
    <>
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="live-indicator" />
            NETWORK OPERATIONS CENTER
          </div>
          <h1>Network Overview</h1>
          <p>
            Monitor your infrastructure health and network performance.
          </p>
        </div>

        <div className="welcome-actions">
          <span className="demo-label">SIMULATED DEMO DATA</span>
          <button className="primary-button">
            <Activity size={16} />
            Live Monitoring
          </button>
        </div>
      </section>

      <section className="metrics-grid">
        <MetricCard
          title="Total Devices"
          value={devicesLoading ? '...' : String(devices.length)}
          change="Registered"
          description="in device inventory"
          icon={Server}
          tone="blue"
        />

        <MetricCard
          title="Online Devices"
          value={devicesLoading ? '...' : String(onlineDevices)}
          change={
            devices.length > 0
              ? `${((onlineDevices / devices.length) * 100).toFixed(1)}%`
              : '0%'
          }
          description="of registered devices"
          icon={Wifi}
          tone="green"
        />

        <MetricCard
          title="Active Alerts"
          value="04"
          change="+2"
          description="since yesterday"
          icon={AlertTriangle}
          tone="orange"
          positive={false}
        />

        <MetricCard
          title="Network Uptime"
          value="N/A"
          change="Tracking"
          description="uptime monitoring pending"
          icon={CheckCircle2}
          tone="purple"
        />
      </section>

      <section className="dashboard-main-grid">
        <TrafficChart />

        <section className="panel health-panel">
          <div className="panel-heading">
            <div>
              <h2>Network Health</h2>
              <p>Overall infrastructure status</p>
            </div>
            <MoreHorizontal size={20} className="muted-icon" />
          </div>

          <div className="health-score">
            <div className="health-ring">
              <div>
                <strong>94</strong>
                <span>/100</span>
              </div>
            </div>

            <div className="health-status">
              <span className="health-status-dot" />
              <strong>Demo Health Score</strong>
              <p>Simulated network health indicator</p>
            </div>
          </div>

          <div className="health-breakdown">
            <div className="health-row">
              <span>
                <i className="status-dot green-dot" /> Operational
              </span>
              <strong>{devicesLoading ? '...' : onlineDevices}</strong>
            </div>

            <div className="health-row">
              <span>
                <i className="status-dot orange-dot" /> Warning
              </span>
              <strong>{devicesLoading ? '...' : warningDevices}</strong>
            </div>

            <div className="health-row">
              <span>
                <i className="status-dot red-dot" /> Offline
              </span>
              <strong>{devicesLoading ? '...' : offlineDevices}</strong>
            </div>
          </div>

          <div className="health-footer">
            <Clock3 size={14} />
            Device inventory status
          </div>
        </section>
      </section>

      <section className="dashboard-bottom-grid">
        <section className="panel devices-panel">
          <div className="panel-heading">
            <div>
              <h2>Device Status</h2>
              <p>Devices registered in the network inventory</p>
            </div>

            <a className="text-button" href="/devices">
              View all devices <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="table-wrapper">
            <table className="devices-table">
              <thead>
                <tr>
                  <th>DEVICE NAME</th>
                  <th>IP ADDRESS</th>
                  <th>TYPE</th>
                  <th>STATUS</th>
                  <th>LAST REPORTED</th>
                </tr>
              </thead>

              <tbody>
                {devicesLoading ? (
                  <tr>
                    <td colSpan={5}>Loading devices...</td>
                  </tr>
                ) : devicesError ? (
                  <tr>
                    <td colSpan={5}>{devicesError}</td>
                  </tr>
                ) : devices.length === 0 ? (
                  <tr>
                    <td colSpan={5}>No devices registered yet.</td>
                  </tr>
                ) : (
                  devices.map((device) => (
                    <tr key={device.id}>
                      <td className="device-name">
                        <span className="device-symbol">
                          <Server size={16} />
                        </span>
                        {device.name}
                      </td>

                      <td>{device.ip_address}</td>

                      <td>{device.device_type.replace('_', ' ')}</td>

                      <td>
                        <span className={`device-status ${device.status}`}>
                          <i />
                          {device.status.charAt(0).toUpperCase() +
                            device.status.slice(1)}
                        </span>
                      </td>

                      <td>
                        {device.last_seen_at
                          ? new Date(device.last_seen_at).toLocaleString()
                          : 'Not reported'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel alerts-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Alerts</h2>
              <p>Latest simulated network events</p>
            </div>
            <button className="text-button">View all</button>
          </div>

          <div className="alerts-list">
            {alerts.map((alert) => (
              <article className="alert-item" key={alert.title}>
                <div className={`alert-icon ${alert.severity.toLowerCase()}`}>
                  <AlertTriangle size={17} />
                </div>

                <div className="alert-content">
                  <strong>{alert.title}</strong>
                  <span>{alert.device}</span>
                  <small>{alert.time}</small>
                </div>

                <span className={`severity ${alert.severity.toLowerCase()}`}>
                  {alert.severity}
                </span>
              </article>
            ))}
          </div>
        </section>
      </section>

      <footer className="dashboard-footer">
        <span>NetPulse Network Monitoring Platform</span>
        <span>
          <ArrowDownRight size={13} />
          Demo environment · Telemetry is simulated
        </span>
      </footer>
    </>
  )
}
