
import { useEffect, useState, type FormEvent } from 'react'
import {
  Activity,
  Plus,
  Search,
  Server,
  RefreshCw,
  X,
  Pencil,
  Trash2,
} from 'lucide-react'

import {
  deviceService,
  type Device,
  type DeviceCreate,
  type DeviceType,
  type DeviceStatus,
} from '../services/deviceService'

const initialFormData: DeviceCreate = {
  name: '',
  ip_address: '',
  device_type: 'router',
  vendor: '',
  model: '',
  location: '',
  status: 'online',
  description: '',
}

export default function Devices() {
  const [devices, setDevices] = useState<Device[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<DeviceType | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<DeviceStatus | 'all'>('all')

  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDevice, setEditingDevice] = useState<Device | null>(null)
  const [formData, setFormData] = useState<DeviceCreate>(initialFormData)
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const fetchDevices = async () => {
    try {
      setLoading(true)
      setError(null)

      const data = await deviceService.getDevices()
      setDevices(data)
    } catch {
      setError(
        'Unable to load devices. Please check the backend connection.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchDevices()
  }, [])

  useEffect(() => {
    setCurrentPage(1)
  }, [search, typeFilter, statusFilter, pageSize])

  const filteredDevices = devices.filter((device) => {
    const matchesSearch = `${device.name} ${device.ip_address}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())

    const matchesType =
      typeFilter === 'all' || device.device_type === typeFilter

    const matchesStatus =
      statusFilter === 'all' || device.status === statusFilter

    return matchesSearch && matchesType && matchesStatus
  })

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDevices.length / pageSize),
  )

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  const paginatedDevices = filteredDevices.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  const startItem =
    filteredDevices.length === 0
      ? 0
      : (currentPage - 1) * pageSize + 1

  const endItem = Math.min(
    currentPage * pageSize,
    filteredDevices.length,
  )

  const onlineCount = devices.filter(
    (device) => device.status === 'online',
  ).length

  const clearFilters = () => {
    setSearch('')
    setTypeFilter('all')
    setStatusFilter('all')
  }

  const hasActiveFilters =
    search.trim() !== '' ||
    typeFilter !== 'all' ||
    statusFilter !== 'all'

  const openAddModal = () => {
    setEditingDevice(null)
    setFormData({ ...initialFormData })
    setFormError(null)
    setIsModalOpen(true)
  }

  const openEditModal = (device: Device) => {
    setEditingDevice(device)

    setFormData({
      name: device.name,
      ip_address: device.ip_address,
      device_type: device.device_type,
      vendor: device.vendor ?? '',
      model: device.model ?? '',
      location: device.location ?? '',
      status: device.status,
      description: device.description ?? '',
    })

    setFormError(null)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    if (formLoading) return

    setIsModalOpen(false)
    setEditingDevice(null)
    setFormData({ ...initialFormData })
    setFormError(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    try {
      setFormLoading(true)
      setFormError(null)

      if (editingDevice) {
        await deviceService.updateDevice(editingDevice.id, formData)
      } else {
        await deviceService.createDevice(formData)
      }

      setIsModalOpen(false)
      setEditingDevice(null)
      setFormData({ ...initialFormData })

      await fetchDevices()
    } catch {
      setFormError(
        'Unable to save device. Check the IP address and ensure the device name and IP are unique.',
      )
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (device: Device) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${device.name}"? This action cannot be undone.`,
    )

    if (!confirmed) return

    try {
      setError(null)
      await deviceService.deleteDevice(device.id)
      await fetchDevices()
    } catch {
      setError('Unable to delete device. Please try again.')
    }
  }

  return (
    <div className="page-content">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="live-indicator" />
            NETWORK OPERATIONS CENTER
          </div>

          <h1>Device Management</h1>
          <p>Register, monitor and manage your network devices.</p>
        </div>

        <div className="welcome-actions">
          <button className="primary-button" onClick={openAddModal}>
            <Plus size={16} />
            Add Device
          </button>
        </div>
      </section>

      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-title">Total Devices</span>
            <div className="metric-icon blue">
              <Server size={20} />
            </div>
          </div>

          <div className="metric-value">
            {loading ? '...' : devices.length}
          </div>

          <div className="metric-footer">
            Registered in inventory
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-top">
            <span className="metric-title">Online Devices</span>
            <div className="metric-icon green">
              <Activity size={20} />
            </div>
          </div>

          <div className="metric-value">
            {loading ? '...' : onlineCount}
          </div>

          <div className="metric-footer">
            Currently marked online
          </div>
        </div>
      </section>

      <section className="panel devices-panel">
        <div className="panel-heading">
          <div>
            <h2>Device Inventory</h2>
            <p>All devices registered in your network</p>
          </div>

          <button
            className="icon-button"
            onClick={() => void fetchDevices()}
            aria-label="Refresh devices"
            disabled={loading}
          >
            <RefreshCw size={18} />
          </button>
        </div>

        <div className="device-toolbar">
          <div className="search-box">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search by device name or IP..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="device-filter-group">
            <select
              className="device-filter"
              aria-label="Filter by device type"
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as DeviceType | 'all')
              }
            >
              <option value="all">All Types</option>
              <option value="router">Router</option>
              <option value="switch">Switch</option>
              <option value="firewall">Firewall</option>
              <option value="server">Server</option>
              <option value="access_point">Access Point</option>
            </select>

            <select
              className="device-filter"
              aria-label="Filter by device status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as DeviceStatus | 'all')
              }
            >
              <option value="all">All Statuses</option>
              <option value="online">Online</option>
              <option value="warning">Warning</option>
              <option value="offline">Offline</option>
              <option value="maintenance">Maintenance</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="clear-filters-button"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        <div className="filter-results">
          Showing {filteredDevices.length} of {devices.length} devices
        </div>

        <div className="table-wrapper">
          <table className="devices-table">
            <thead>
              <tr>
                <th>DEVICE NAME</th>
                <th>IP ADDRESS</th>
                <th>TYPE</th>
                <th>VENDOR</th>
                <th>LOCATION</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7}>Loading devices...</td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7}>{error}</td>
                </tr>
              ) : filteredDevices.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    {hasActiveFilters
                      ? 'No devices match the selected search and filters.'
                      : 'No devices registered yet.'}
                  </td>
                </tr>
              ) : (
                paginatedDevices.map((device) => (
                  <tr key={device.id}>
                    <td className="device-name">
                      <span className="device-symbol">
                        <Server size={16} />
                      </span>
                      {device.name}
                    </td>

                    <td>{device.ip_address}</td>

                    <td>{device.device_type.replace('_', ' ')}</td>

                    <td>{device.vendor || '—'}</td>

                    <td>{device.location || '—'}</td>

                    <td>
                      <span className={`device-status ${device.status}`}>
                        <i />
                        {device.status.charAt(0).toUpperCase() +
                          device.status.slice(1)}
                      </span>
                    </td>

                    <td>
                      <div className="device-actions">
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Edit ${device.name}`}
                          title="Edit device"
                          onClick={() => openEditModal(device)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="icon-button delete-button"
                          aria-label={`Delete ${device.name}`}
                          title="Delete device"
                          onClick={() => void handleDelete(device)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && !error && filteredDevices.length > 0 && (
          <div className="device-pagination">
            <div className="pagination-info">
              Showing {startItem}–{endItem} of {filteredDevices.length} devices
            </div>

            <div className="pagination-controls">
              <label className="page-size-label">
                Rows per page

                <select
                  className="page-size-select"
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value))
                  }}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </label>

              <button
                type="button"
                className="pagination-button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
              >
                Previous
              </button>

              <span className="pagination-page">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                className="pagination-button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {isModalOpen && (
        <div
          className="modal-overlay"
          onClick={(event) => {
            if (
              event.target === event.currentTarget &&
              !formLoading
            ) {
              closeModal()
            }
          }}
        >
          <section
            className="device-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="device-modal-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="device-modal-title">
                  {editingDevice ? 'Edit Device' : 'Register New Device'}
                </h2>

                <p>
                  {editingDevice
                    ? 'Update the device information.'
                    : 'Add a device to your network inventory.'}
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                aria-label="Close dialog"
                disabled={formLoading}
                onClick={closeModal}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="device-form-grid">
                <label className="form-field">
                  Device Name *
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="e.g. Core-Router-02"
                    value={formData.name}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        name: event.target.value,
                      })
                    }
                  />
                </label>

                <label className="form-field">
                  IP Address *
                  <input
                    type="text"
                    required
                    placeholder="e.g. 192.168.1.2"
                    value={formData.ip_address}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        ip_address: event.target.value,
                      })
                    }
                  />
                </label>

                <label className="form-field">
                  Device Type *
                  <select
                    required
                    value={formData.device_type}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        device_type: event.target.value as DeviceCreate['device_type'],
                      })
                    }
                  >
                    <option value="router">Router</option>
                    <option value="switch">Switch</option>
                    <option value="firewall">Firewall</option>
                    <option value="server">Server</option>
                    <option value="access_point">Access Point</option>
                  </select>
                </label>

                <label className="form-field">
                  Status
                  <select
                    value={formData.status}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        status: event.target.value as DeviceCreate['status'],
                      })
                    }
                  >
                    <option value="online">Online</option>
                    <option value="warning">Warning</option>
                    <option value="offline">Offline</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </label>

                <label className="form-field">
                  Vendor
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="e.g. Cisco"
                    value={formData.vendor ?? ''}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        vendor: event.target.value,
                      })
                    }
                  />
                </label>

                <label className="form-field">
                  Model
                  <input
                    type="text"
                    maxLength={100}
                    placeholder="e.g. ISR 4331"
                    value={formData.model ?? ''}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        model: event.target.value,
                      })
                    }
                  />
                </label>

                <label className="form-field full-width">
                  Location
                  <input
                    type="text"
                    maxLength={150}
                    placeholder="e.g. Pune Office"
                    value={formData.location ?? ''}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        location: event.target.value,
                      })
                    }
                  />
                </label>

                <label className="form-field full-width">
                  Description
                  <textarea
                    rows={3}
                    maxLength={500}
                    placeholder="Enter a short device description"
                    value={formData.description ?? ''}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        description: event.target.value,
                      })
                    }
                  />
                </label>
              </div>

              {formError && (
                <div className="form-error" role="alert">
                  {formError}
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={formLoading}
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={formLoading}
                >
                  {editingDevice ? (
                    <Pencil size={16} />
                  ) : (
                    <Plus size={16} />
                  )}

                  {formLoading
                    ? 'Saving...'
                    : editingDevice
                      ? 'Save Changes'
                      : 'Register Device'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
