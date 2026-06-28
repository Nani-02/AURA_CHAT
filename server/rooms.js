// Default popular rooms
const rooms = [
  { name: 'General Chat', description: 'The main lobby for everyone to hang out and talk.', category: 'General', createdBy: 'System', isDefault: true },
  { name: 'Coding', description: 'Discuss programming, frameworks, clean code, and debug together.', category: 'Tech', createdBy: 'System', isDefault: true },
  { name: 'Gaming', description: 'PC, console, mobile gaming chat, LFG, and tournament discussion.', category: 'Entertainment', createdBy: 'System', isDefault: true },
  { name: 'Music', description: 'Share playlists, instruments, music production tips, and bands.', category: 'Art', createdBy: 'System', isDefault: true },
  { name: 'Movies', description: 'Review the latest blockbusters, TV shows, and cinema news.', category: 'Entertainment', createdBy: 'System', isDefault: true }
];

/**
 * Get all rooms with current online counts from users module
 * @param {Array} allUsers - Array of all active users from users.js
 */
function getRoomsList(allUsers = []) {
  return rooms.map(room => {
    const onlineCount = allUsers.filter(u => u.room.toLowerCase() === room.name.toLowerCase()).length;
    return {
      ...room,
      onlineCount
    };
  });
}

/**
 * Create a new room if it does not already exist
 * @param {string} name - Room name
 * @param {string} description - Room description
 * @param {string} category - Category tag
 * @param {string} createdBy - Username of creator
 */
function createRoom(name, description = '', category = 'Custom', createdBy = 'User') {
  name = name.trim();
  const exists = rooms.find(r => r.name.toLowerCase() === name.toLowerCase());
  
  if (exists) {
    return { error: 'Room already exists.' };
  }

  // Room rules: limit name size
  if (name.length > 25) {
    return { error: 'Room name is too long (max 25 characters).' };
  }

  const newRoom = {
    name,
    description: description.trim() || 'A custom chat room.',
    category: category.trim() || 'Custom',
    createdBy: createdBy,
    isDefault: false
  };

  rooms.push(newRoom);
  return { room: newRoom };
}

/**
 * Get details of a specific room
 * @param {string} name - Room name
 */
function getRoomDetails(name) {
  return rooms.find(r => r.name.toLowerCase() === name.toLowerCase());
}

module.exports = {
  getRoomsList,
  createRoom,
  getRoomDetails,
  rooms
};
