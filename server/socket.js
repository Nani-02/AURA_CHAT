const socketIo = require('socket.io');
const { addUser, removeUser, getUser, getUsersInRoom, incrementMessageCount, users } = require('./users');
const { getRoomsList, createRoom } = require('./rooms');

function initSocket(server) {
  const io = socketIo(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log(`New socket connection: ${socket.id}`);

    // Immediately send current rooms list to the connected client
    socket.emit('rooms-list', getRoomsList(users));

    // Client requests room list update
    socket.on('get-rooms', () => {
      socket.emit('rooms-list', getRoomsList(users));
    });

    // Create a new room
    socket.on('create-room', ({ roomName, description, category, username }, callback) => {
      const result = createRoom(roomName, description, category, username);
      if (result.error) {
        if (callback) callback({ success: false, error: result.error });
        return;
      }

      // Notify all connected clients about the new room list
      io.emit('rooms-list', getRoomsList(users));
      
      // Broadcast system toast notification to all users about new room
      io.emit('room-created-toast', {
        roomName: result.room.name,
        createdBy: username
      });

      if (callback) callback({ success: true, room: result.room });
    });

    // Join a room
    socket.on('join-room', ({ username, avatar, roomName }, callback) => {
      // First, remove the user if they were already tracked in another room on this socket ID
      removeUser(socket.id);

      const { error, user } = addUser(socket.id, username, avatar, roomName);

      if (error) {
        if (callback) callback({ success: false, error });
        return;
      }

      // Join the Socket.IO room channel
      socket.join(user.room);

      // Welcome current user (system message)
      socket.emit('message', {
        id: `sys-${Date.now()}-welcome`,
        username: 'Aura Bot',
        avatar: 'system',
        text: `Welcome to the "${user.room}" room, ${user.username}! Let's keep it friendly.`,
        timestamp: Date.now(),
        isSystem: true
      });

      // Broadcast to other users in the room
      socket.to(user.room).emit('message', {
        id: `sys-${Date.now()}-join`,
        username: 'Aura Bot',
        avatar: 'system',
        text: `${user.username} has entered the room.`,
        timestamp: Date.now(),
        isSystem: true
      });

      // Update room users list for everyone in the room
      io.to(user.room).emit('room-users', {
        room: user.room,
        users: getUsersInRoom(user.room)
      });

      // Broadcast globally updated room lists (to refresh online counts)
      io.emit('rooms-list', getRoomsList(users));

      if (callback) {
        callback({ success: true, user });
      }
    });

    // Handle user typing
    socket.on('typing', () => {
      const user = getUser(socket.id);
      if (user) {
        socket.to(user.room).emit('typing', {
          username: user.username,
          id: user.id
        });
      }
    });

    // Handle user stopped typing
    socket.on('stop-typing', () => {
      const user = getUser(socket.id);
      if (user) {
        socket.to(user.room).emit('stop-typing', {
          id: user.id
        });
      }
    });

    // Handle incoming chat messages
    socket.on('chat-message', (messageText, callback) => {
      const user = getUser(socket.id);
      if (user) {
        incrementMessageCount(socket.id);
        const messageData = {
          id: `msg-${Date.now()}-${socket.id}`,
          username: user.username,
          avatar: user.avatar,
          text: messageText,
          timestamp: Date.now(),
          isSystem: false
        };

        // Broadcast to all users in the room
        io.to(user.room).emit('message', messageData);

        if (callback) callback({ success: true });
      } else {
        if (callback) callback({ success: false, error: 'User session not found.' });
      }
    });

    // Handle client disconnecting
    socket.on('disconnect', () => {
      const user = removeUser(socket.id);
      console.log(`Socket disconnected: ${socket.id}`);

      if (user) {
        // Broadcast leave message to room users
        io.to(user.room).emit('message', {
          id: `sys-${Date.now()}-leave`,
          username: 'Aura Bot',
          avatar: 'system',
          text: `${user.username} has left the room.`,
          timestamp: Date.now(),
          isSystem: true
        });

        // Broadcast updated room users list to room
        io.to(user.room).emit('room-users', {
          room: user.room,
          users: getUsersInRoom(user.room)
        });

        // Broadcast globally updated room lists (to refresh online counts)
        io.emit('rooms-list', getRoomsList(users));
        
        // Notify others that this user stopped typing just in case
        socket.to(user.room).emit('stop-typing', {
          id: socket.id
        });
      }
    });
  });

  return io;
}

module.exports = initSocket;
