// Active users storage in memory
const users = [];

/**
 * Add a new user to the list
 * @param {string} id - Socket ID
 * @param {string} username - User nickname
 * @param {string} avatar - Avatar name/index
 * @param {string} room - Current room name
 */
function addUser(id, username, avatar, room) {
  // Clean the data
  username = username.trim();
  room = room.trim();

  // Check if username is taken in the same room (case-insensitive)
  const existingUser = users.find(
    (user) => user.room.toLowerCase() === room.toLowerCase() && user.username.toLowerCase() === username.toLowerCase()
  );

  if (existingUser) {
    return { error: 'Username is taken in this room.' };
  }

  const user = { id, username, avatar, room, loginTime: Date.now(), messagesCount: 0 };
  users.push(user);
  return { user };
}

/**
 * Remove user by Socket ID
 * @param {string} id - Socket ID
 */
function removeUser(id) {
  const index = users.findIndex((user) => user.id === id);

  if (index !== -1) {
    return users.splice(index, 1)[0];
  }
  return null;
}

/**
 * Get user by Socket ID
 * @param {string} id - Socket ID
 */
function getUser(id) {
  return users.find((user) => user.id === id);
}

/**
 * Get all users in a specific room
 * @param {string} room - Room name
 */
function getUsersInRoom(room) {
  return users.filter((user) => user.room === room);
}

/**
 * Update the user's room
 * @param {string} id - Socket ID
 * @param {string} newRoom - New room name
 */
function updateUserRoom(id, newRoom) {
  const user = getUser(id);
  if (user) {
    user.room = newRoom;
    return user;
  }
  return null;
}

/**
 * Increment message count for a user
 * @param {string} id - Socket ID
 */
function incrementMessageCount(id) {
  const user = getUser(id);
  if (user) {
    user.messagesCount = (user.messagesCount || 0) + 1;
    return user.messagesCount;
  }
  return 0;
}

module.exports = {
  addUser,
  removeUser,
  getUser,
  getUsersInRoom,
  updateUserRoom,
  incrementMessageCount,
  users
};
