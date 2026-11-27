import { Bell, ChevronDown, Search } from 'lucide-react'

export default function Header() {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>Workspace</span>
        <span className="breadcrumb-divider">/</span>
        <strong>Overview</strong>
      </div>

      <div className="topbar-actions">
        <div className="search-box">
          <Search size={17} />
          <input type="text" placeholder="Search devices, alerts..." />
          <kbd>⌘ K</kbd>
        </div>

        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <button className="profile-button">
          <div className="user-avatar small">AD</div>
          <span>Admin</span>
          <ChevronDown size={15} />
        </button>
      </div>
    </header>
  )
}