const express = require('express');
const http = require('http');
const path = require('path');
const initSocket = require('./socket');

const app = express();
const server = http.createServer(app);

// Initialize Socket.io integration
initSocket(server);

// Serve static assets from the client directory
app.use(express.static(path.join(__dirname, '../client')));

// Basic route redirecting roots to index.html if needed
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Configure port
const PORT = process.env.PORT || 3000;

// Start server listening
server.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`   ✨ AURA CHAT PRO SERVER BOOTED SUCCESSFULLY ✨  `);
  console.log(`   Port: ${PORT}                                 `);
  console.log(`   Local Access: http://localhost:${PORT}        `);
  console.log(`==================================================`);
});
