import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'

import Overview from './pages/Overview'
import Devices from './pages/Devices'
import Topology from './pages/Topology'
import Monitoring from './pages/Monitoring'
import Alerts from './pages/Alerts'
import Incidents from './pages/Incidents'

import './App.css'

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar />

        <main className="main-area">
          <Header />

          <Routes>
            <Route
              path="/"
              element={
                <div className="page-content">
                  <Overview />
                </div>
              }
            />

            <Route path="/devices" element={<Devices />} />
            <Route path="/topology" element={<Topology />} />
            <Route path="/monitoring" element={<Monitoring />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/incidents" element={<Incidents />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App
