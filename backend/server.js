require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

// Make io accessible in routes
app.set('io', io);

// Routes
app.use('/api/visitors', require('./routes/visitors'));
app.use('/api/zones', require('./routes/zones'));
app.use('/api/dwelltime', require('./routes/dwelltime'));
app.use('/api/sentiment', require('./routes/sentiment'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/heatmap', require('./routes/heatmap'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/insights', require('./routes/insights'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'VisionSense Backend', timestamp: new Date() });
});

// Socket.IO connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB Atlas');
    
    // Seed zones if empty
    const Zone = require('./models/Zone');
    const count = await Zone.countDocuments();
    if (count === 0) {
      await require('./services/seeder').seedZones();
      console.log('✅ Showroom zones seeded');
    }

    // Start the simulator
    const simulator = require('./services/simulator');
    simulator.start(io);
    console.log('✅ Data simulator started');

    server.listen(PORT, () => {
      console.log(`🚀 VisionSense Backend running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });
