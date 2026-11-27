
import { NavLink } from 'react-router-dom'

import {
  Activity,
  Bell,
  ChartNoAxesCombined,
  CircleHelp,
  LayoutDashboard,
  Network,
  Settings,
  ShieldCheck,
  Server,
} from 'lucide-react'

const navigation = [
  { label: 'Overview', icon: LayoutDashboard, path: '/' },
  { label: 'Devices', icon: Server, path: '/devices' },
  { label: 'Network Topology', icon: Network, path: '/topology' },
  { label: 'Monitoring', icon: Activity, path: '/monitoring' },
  { label: 'Alerts', icon: Bell, path: '/alerts' },
  { label: 'Incidents', icon: ShieldCheck, path: '/incidents' },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Activity size={22} />
        </div>
        <div>
          <h1>NetPulse</h1>
          <span>NETWORK OPERATIONS</span>
        </div>
      </div>

      <div className="sidebar-section-label">WORKSPACE</div>

      <nav className="sidebar-nav">
        {navigation.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              to={item.path}
              key={item.label}
              end={item.path === '/'}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{item.label}</span>

              {item.label === 'Alerts' && (
                <span className="nav-count">4</span>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="sidebar-bottom">
        <a href="#" className="nav-item">
          <ChartNoAxesCombined size={19} />
          <span>Reports</span>
        </a>

        <a href="#" className="nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </a>

        <a href="#" className="nav-item">
          <CircleHelp size={19} />
          <span>Help & Support</span>
        </a>

        <div className="sidebar-user">
          <div className="user-avatar">AD</div>
          <div className="user-details">
            <strong>Admin User</strong>
            <span>Network Administrator</span>
          </div>
          <span className="online-dot" />
        </div>
      </div>
    </aside>
  )
}
