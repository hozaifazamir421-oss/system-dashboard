const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const si = require('systeminformation');

const app = express();
const server = http.createServer(app);


const io = new Server(server, {
  cors: {
    origin: "*",
  }
});

io.on('connection', (socket) => {
console.log(`New client connected:  ${socket.id}`);

  
  const interval = setInterval(async () => {
    try {
      const cpu = await si.currentLoad();
      const mem = await si.mem();
      const os = await si.osInfo(); // Get OS details
      const time = si.time();
      
      const stats = {
        cpuLoad: cpu.currentLoad.toFixed(2),                // in percentage
        memUsed: (mem.used / 1024 / 1024 / 1024).toFixed(2),  //to GB
        memTotal: (mem.total / 1024 / 1024 / 1024).toFixed(2), //to GB
        osPlatfomrm: os.platform,
        osDistro: os.distro,
        uptime: (time.uptime / 3600).toFixed(2), // in hours
      };

      socket.emit('stats', stats);
    } catch (e) {
      console.error("Error fetching system stats:", e);
    }
  }, 2000);

  socket.on('disconnect', () => {
    console.log('Client disconnected');
    clearInterval(interval); 
  });
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});