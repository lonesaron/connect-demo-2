const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static HTML files
app.use(express.static(path.join(__dirname)));

let playbackState = {
  isPlaying: false,
  currentTrack: 'Song A',
  volume: 50,
  activeDevice: null,
  devices: {}
};

io.on('connection', (socket) => {
  socket.on('register', (deviceInfo) => {
    playbackState.devices[socket.id] = {
      id: socket.id,
      ...deviceInfo
    };
    io.emit('state-update', playbackState);
  });

  socket.on('command', (cmd) => {
    if (cmd.type === 'play') playbackState.isPlaying = true;
    if (cmd.type === 'pause') playbackState.isPlaying = false;
    if (cmd.type === 'volume') playbackState.volume = parseInt(cmd.value);
    if (cmd.type === 'set-device') playbackState.activeDevice = cmd.value;
    io.emit('state-update', playbackState);
  });

  socket.on('disconnect', () => {
    delete playbackState.devices[socket.id];
    if (playbackState.activeDevice === socket.id) {
      playbackState.activeDevice = null;
    }
    io.emit('state-update', playbackState);
  });
});

server.listen(3000, () => console.log('Server on http://localhost:3000'));