// Minimal Socket.IO chat server
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  socket.on('joinRoom', ({ roomId }) => {
    if (roomId) {
      socket.join(roomId);
    }
  });

  socket.on('leaveRoom', ({ roomId }) => {
    if (roomId) {
      socket.leave(roomId);
    }
  });

  socket.on('sendMessage', ({ roomId, message }) => {
    if (!roomId || !message) return;
    // Broadcast to everyone else in the room
    socket.to(roomId).emit('newMessage', { roomId, message });
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket server running on :${PORT}`);
});


