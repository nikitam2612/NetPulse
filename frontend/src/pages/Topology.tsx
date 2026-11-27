
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  Handle,
  Position,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Network,
  RefreshCw,
  Router,
  Server,
  Shield,
  Wifi,
  X,
} from 'lucide-react'

import {
  deviceService,
  type Device,
  type DeviceStatus,
  type DeviceType,
} from '../services/deviceService'

type NetworkNodeData = {
  device: Device
  selected: boolean
}

function DeviceNode({ data }: NodeProps<Node<NetworkNodeData>>) {
  const device = data.device

  const statusColor: Record<DeviceStatus, string> = {
    online: '#16a34a',
    warning: '#d97706',
    offline: '#dc2626',
    maintenance: '#64748b',
  }

  const DeviceIcon = {
    router: Router,
    switch: Network,
    firewall: Shield,
    server: Server,
    access_point: Wifi,
  }[device.device_type]

  return (
    <div className={`topology-node ${data.selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />

      <div className="topology-node-icon">
        <DeviceIcon size={22} />
      </div>

      <div className="topology-node-info">
        <strong>{device.name}</strong>
        <span>{device.ip_address}</span>
        <small>
          <Circle size={8} fill={statusColor[device.status]} color={statusColor[device.status]} />
          {device.status.toUpperCase()}
        </small>
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  )
}

const nodeTypes = {
  device: DeviceNode,
}

const statusLabels: Record<DeviceStatus, string> = {
  online: 'Online',
  warning: 'Warning',
  offline: 'Offline',
  maintenance: 'Maintenance',
}

const statusColors: Record<DeviceStatus, string> = {
  online: '#16a34a',
  warning: '#d97706',
  offline: '#dc2626',
  maintenance: '#64748b',
}

export default function Topology() {
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null)

  const fetchDevices = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const data = await deviceService.getDevices()
      setDevices(data)
    } catch {
      setError('Unable to load network devices. Check the backend connection.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchDevices()
  }, [fetchDevices])

  const onlineCount = devices.filter((device) => device.status === 'online').length
  const warningCount = devices.filter((device) => device.status === 'warning').length
  const offlineCount = devices.filter((device) => device.status === 'offline').length

  const nodes = useMemo<Node<NetworkNodeData>[]>(() => {
    const sortedDevices = [...devices].sort((a, b) => {
      const order: Record<DeviceType, number> = {
        router: 0,
        firewall: 1,
        switch: 2,
        access_point: 3,
        server: 4,
      }

      return order[a.device_type] - order[b.device_type]
    })

    return sortedDevices.map((device, index) => ({
      id: device.id,
      type: 'device',
      position: {
        x: 120 + (index % 3) * 290,
        y: 100 + Math.floor(index / 3) * 190,
      },
      data: {
        device,
        selected: selectedDevice?.id === device.id,
      },
    }))
  }, [devices, selectedDevice])

  const edges = useMemo<Edge[]>(() => {
    return devices.slice(1).map((device) => ({
      id: `connection-${devices[0]?.id}-${device.id}`,
      source: devices[0]?.id ?? '',
      target: device.id,
      type: 'smoothstep',
      animated: devices[0]?.status === 'online' && device.status === 'online',
      style: {
        stroke:
          device.status === 'offline'
            ? '#dc2626'
            : device.status === 'warning'
              ? '#d97706'
              : '#3478f6',
        strokeWidth: 2,
      },
      label: 'Demo link',
      labelStyle: { fill: '#64748b', fontSize: 10 },
      labelBgStyle: { fill: '#ffffff' },
    }))
  }, [devices])

  const onNodeClick = useCallback((_event: React.MouseEvent, node: Node<NetworkNodeData>) => {
    setSelectedDevice(node.data.device)
  }, [])

  const onPaneClick = useCallback(() => {
    setSelectedDevice(null)
  }, [])

  return (
    <div className="page-content topology-page">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="live-indicator" />
            NETWORK OPERATIONS CENTER
          </div>
          <h1>Network Topology</h1>
          <p>Visualize your network devices and their simulated connections.</p>
        </div>

        <div className="welcome-actions">
          <span className="demo-label">SIMULATED TOPOLOGY</span>
          <button className="primary-button" onClick={() => void fetchDevices()} disabled={loading}>
            <RefreshCw size={16} />
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </section>

      <section className="topology-summary">
        <div className="topology-stat-card">
          <div className="topology-stat-icon blue"><Network size={20} /></div>
          <div><span>Total Devices</span><strong>{devices.length}</strong></div>
        </div>

        <div className="topology-stat-card">
          <div className="topology-stat-icon green"><CheckCircle2 size={20} /></div>
          <div><span>Online</span><strong>{onlineCount}</strong></div>
        </div>

        <div className="topology-stat-card">
          <div className="topology-stat-icon orange"><AlertTriangle size={20} /></div>
          <div><span>Warning</span><strong>{warningCount}</strong></div>
        </div>

        <div className="topology-stat-card">
          <div className="topology-stat-icon red"><Activity size={20} /></div>
          <div><span>Offline</span><strong>{offlineCount}</strong></div>
        </div>
      </section>

      <section className="topology-panel">
        <div className="topology-panel-header">
          <div>
            <h2>Network Map</h2>
            <p>Drag devices to arrange the topology. Use controls to zoom and pan.</p>
          </div>
          <span className="topology-demo-badge">DEMO CONNECTIONS</span>
        </div>

        {loading ? (
          <div className="topology-message">Loading network devices...</div>
        ) : error ? (
          <div className="topology-message topology-error">{error}</div>
        ) : devices.length === 0 ? (
          <div className="topology-message">
            <Network size={30} />
            <strong>No devices available</strong>
            <span>Add devices in Device Management to view your topology.</span>
          </div>
        ) : (
          <div className="topology-canvas">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              onNodeClick={onNodeClick}
              onPaneClick={onPaneClick}
              fitView
              fitViewOptions={{ padding: 0.25 }}
              minZoom={0.3}
              maxZoom={1.8}
            >
              <Background color="#dce3ee" gap={20} />
              <Controls />
              <MiniMap
                nodeColor={(node) => {
                  const device = (node.data as NetworkNodeData).device
                  return statusColors[device.status]
                }}
                maskColor="rgba(16, 27, 49, 0.08)"
              />
            </ReactFlow>
          </div>
        )}
      </section>

      <section className="topology-legend">
        <div><span className="legend-dot green" /> Online</div>
        <div><span className="legend-dot orange" /> Warning</div>
        <div><span className="legend-dot red" /> Offline</div>
        <div><span className="legend-dot gray" /> Maintenance</div>
        <div className="topology-legend-note">Connections are simulated for demonstration.</div>
      </section>

      {selectedDevice && (
        <div className="topology-details">
          <div className="topology-details-header">
            <div>
              <span>SELECTED DEVICE</span>
              <h2>{selectedDevice.name}</h2>
            </div>
            <button
              className="topology-close"
              onClick={() => setSelectedDevice(null)}
              aria-label="Close device details"
            >
              <X size={18} />
            </button>
          </div>

          <div className="topology-details-grid">
            <div><span>IP Address</span><strong>{selectedDevice.ip_address}</strong></div>
            <div><span>Device Type</span><strong>{selectedDevice.device_type.replace('_', ' ')}</strong></div>
            <div><span>Vendor</span><strong>{selectedDevice.vendor || 'Not specified'}</strong></div>
            <div><span>Model</span><strong>{selectedDevice.model || 'Not specified'}</strong></div>
            <div><span>Location</span><strong>{selectedDevice.location || 'Not specified'}</strong></div>
            <div>
              <span>Status</span>
              <strong style={{ color: statusColors[selectedDevice.status] }}>
                {statusLabels[selectedDevice.status]}
              </strong>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
