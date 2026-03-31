# Smart Auction System

A real-time bidding platform built with the MERN stack (MongoDB, Express, React, Node.js) and Socket.IO.

## Features
- Real-time bid updates via WebSockets.
- Live countdown timers synced across clients.
- Fraud detection for suspicious bidding behavior.
- Admin dashboard for monitoring and analytics.

---

## Tech Stack
- **Frontend**: React, Zustand, Socket.IO Client, CSS
- **Backend**: Node.js, Express, Socket.IO, JWT
- **Database**: MongoDB (Mongoose)

## Getting Started

### 1. MongoDB Setup (Atlas)
Since no local instance exists:
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register).
2. Get your connection string.
3. Create `server/.env` and set `MONGO_URI=your_connection_string`.