import { useEffect, useState } from 'react';
import io from 'socket.io-client';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './App.css'; // Importing our new CSS file

const socket = io('http://localhost:5000');

function App() {
  const [dataHistory, setDataHistory] = useState([]);
  const [currentStats, setCurrentStats] = useState({ 
    cpuLoad: 0, memUsed: 0, memTotal: 0, osDistro: 'Loading...', uptime: 0 
  });

  useEffect(() => {
    socket.on('stats', (newData) => {
      setCurrentStats(newData);
      setDataHistory((prev) => [...prev, { time: new Date().toLocaleTimeString().split(' ')[0], ...newData }].slice(-20));
    });
    return () => socket.off('stats');
  }, []);

  return (
    <div className="dashboard-container">
      
      <header className="dashboard-header">
        <h1 className="dashboard-title">IoT Edge Telemetry</h1>
        <p className="dashboard-subtitle">
          Device: <span className="highlight-text">{currentStats.osDistro}</span> | 
          Uptime: <span className="highlight-text">{currentStats.uptime} Hours</span>
        </p>
      </header>

      <div className="main-content">
        
        <div className="stats-grid">
          <StatCard title="CPU Usage" value={`${currentStats.cpuLoad}%`}  />
          <StatCard title="RAM Consumption" value={`${currentStats.memUsed} GB`} subtitle={`Available: ${currentStats.memTotal} GB`}  />
          <StatCard title="Device Status" value={<><span className="live-dot"></span>Online</>}  />
          <StatCard title="System Health" value="Stable"  />
        </div>

        <div className="graph-section">
          <h3 className="graph-title">Live Performance Stream (CPU %)</h3>
          <div className="graph-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataHistory}>
                <defs>
                  <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4ade80" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4ade80" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" vertical={false} />
                <XAxis dataKey="time" stroke="#718096" fontSize={12} tickMargin={10} />
                <YAxis stroke="#718096" fontSize={12} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#1a202c', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Area type="monotone" dataKey="cpuLoad" stroke="#4ade80" fill="url(#colorCpu)" strokeWidth={4} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, color }) {
  return (
    <div className="stat-card" >
      <h4 className="stat-card-title">{title}</h4>
      <p className="stat-card-value">{value}</p>
      {subtitle && <p className="stat-card-subtitle">{subtitle}</p>}
    </div>
  );
}

export default App;