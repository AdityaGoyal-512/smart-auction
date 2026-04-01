const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { initSocketHandlers } = require('./sockets/auctionSocket');
const { startScheduler } = require('./services/scheduler');

// Load env vars
dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Make io accessible in routes if needed
app.set('io', io);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/auctions', require('./routes/auctions'));
app.use('/api/bids', require('./routes/bids'));
app.use('/api/admin', require('./routes/admin'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Smart Auction Server is running' });
});

// Initialise Socket.IO handlers
initSocketHandlers(io);

// Connect to DB, start scheduler, and listen
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  startScheduler(io);
  server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
});
