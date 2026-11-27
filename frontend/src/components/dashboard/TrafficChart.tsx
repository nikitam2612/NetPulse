import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const trafficData = [
  { time: '00:00', inbound: 32, outbound: 18 },
  { time: '02:00', inbound: 26, outbound: 14 },
  { time: '04:00', inbound: 38, outbound: 21 },
  { time: '06:00', inbound: 45, outbound: 27 },
  { time: '08:00', inbound: 61, outbound: 36 },
  { time: '10:00', inbound: 55, outbound: 32 },
  { time: '12:00', inbound: 75, outbound: 44 },
  { time: '14:00', inbound: 68, outbound: 40 },
  { time: '16:00', inbound: 83, outbound: 52 },
  { time: '18:00', inbound: 72, outbound: 43 },
  { time: '20:00', inbound: 58, outbound: 35 },
  { time: '22:00', inbound: 48, outbound: 28 },
]

export default function TrafficChart() {
  return (
    <section className="panel traffic-panel">
      <div className="panel-heading">
        <div>
          <h2>Network Traffic</h2>
          <p>Inbound and outbound bandwidth over the last 24 hours</p>
        </div>
        <select aria-label="Traffic time range" defaultValue="24h">
          <option value="24h">Last 24 hours</option>
          <option value="7d">Last 7 days</option>
        </select>
      </div>

      <div className="chart-legend">
        <span><i className="legend-dot inbound" /> Inbound</span>
        <span><i className="legend-dot outbound" /> Outbound</span>
        <span className="chart-unit">Bandwidth (Mbps)</span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trafficData} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="inboundGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3478f6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3478f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="outboundGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#20b486" stopOpacity={0.16} />
                <stop offset="95%" stopColor="#20b486" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="#edf0f5" vertical={false} />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#8993a5', fontSize: 11 }}
              dy={10}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#8993a5', fontSize: 11 }}
            />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="inbound"
              name="Inbound"
              stroke="#3478f6"
              strokeWidth={2.5}
              fill="url(#inboundGradient)"
            />
            <Area
              type="monotone"
              dataKey="outbound"
              name="Outbound"
              stroke="#20b486"
              strokeWidth={2.5}
              fill="url(#outboundGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}