/**
 * Aura Chat Pro - Rooms Selection Functionality
 */

document.addEventListener('DOMContentLoaded', () => {
  // Validate that user is signed in
  checkAuth(true);

  // Populate user credentials in navigation header
  const username = localStorage.getItem('aura-username');
  const avatar = localStorage.getItem('aura-avatar');
  
  const navUsername = document.getElementById('navbar-username-lbl');
  const navAvatar = document.getElementById('navbar-avatar-box');
  
  if (navUsername) navUsername.innerText = username;
  if (navAvatar) navAvatar.innerHTML = getAvatarSvg(avatar);

  // Connect to the socket server
  const socket = io();

  const roomsListContainer = document.getElementById('rooms-list-container');
  const globalOnlineBadge = document.getElementById('global-online-count-badge');
  const createRoomForm = document.getElementById('create-room-form');

  // Socket: Listen to rooms list broadcast
  socket.on('rooms-list', (rooms) => {
    renderRooms(rooms);
    updateTotalOnlineCount(rooms);
  });

  // Socket: Listen to room creation toast updates
  socket.on('room-created-toast', ({ roomName, createdBy }) => {
    if (createdBy !== username) {
      showToast(`⚡ New room "${roomName}" created by ${createdBy}!`, 'info');
    }
  });

  // Render rooms dynamically
  function renderRooms(rooms) {
    roomsListContainer.innerHTML = '';
    
    if (rooms.length === 0) {
      roomsListContainer.innerHTML = `
        <div class="glass-card" style="text-align: center; padding: 40px;">
          <p style="color: var(--text-secondary);">No rooms available. Create the first one!</p>
        </div>
      `;
      return;
    }

    rooms.forEach(room => {
      const card = document.createElement('div');
      card.className = 'room-item-card';
      
      card.innerHTML = `
        <div class="room-info">
          <div class="room-meta">
            <span class="room-category">${room.category}</span>
            <span class="room-count-badge">
              <span class="online-dot"></span>
              ${room.onlineCount} online
            </span>
          </div>
          <h3 class="room-name-title">${room.name}</h3>
          <p class="room-desc-para">${room.description}</p>
        </div>
        <button class="btn btn-secondary join-btn" data-room="${room.name}">Join Room</button>
      `;
      
      roomsListContainer.appendChild(card);
    });

    // Add Card click listeners
    document.querySelectorAll('.room-item-card').forEach(card => {
      card.addEventListener('click', () => {
        const btn = card.querySelector('.join-btn');
        if (btn) {
          const roomName = btn.getAttribute('data-room');
          joinRoomRedirect(roomName);
        }
      });
    });

    // Add Join click listeners
    document.querySelectorAll('.join-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent card click from triggering twice
        const roomName = btn.getAttribute('data-room');
        joinRoomRedirect(roomName);
      });
    });
  }

  // Calculate and update global online users count
  function updateTotalOnlineCount(rooms) {
    const totalUsers = rooms.reduce((acc, cur) => acc + (cur.onlineCount || 0), 0);
    globalOnlineBadge.innerHTML = `<span class="online-dot"></span> ${totalUsers} user${totalUsers === 1 ? '' : 's'} online`;
  }

  // Redirect to chat dashboard with room name query parameter
  function joinRoomRedirect(roomName) {
    // Record this room in local storage history
    const joinedRooms = JSON.parse(localStorage.getItem('aura-joined-rooms') || '[]');
    if (!joinedRooms.includes(roomName)) {
      joinedRooms.push(roomName);
      localStorage.setItem('aura-joined-rooms', JSON.stringify(joinedRooms));
    }
    
    playSynthSound('receive');
    window.location.href = `chat.html?room=${encodeURIComponent(roomName)}`;
  }

  // Handle Form Submission for new custom room creation
  createRoomForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const roomName = document.getElementById('new-room-name').value.trim();
    const category = document.getElementById('new-room-category').value;
    const description = document.getElementById('new-room-desc').value.trim();
    
    // Check validation rules
    if (roomName.length < 3 || roomName.length > 25) {
      showToast('Room name must be between 3 and 25 characters.', 'danger');
      return;
    }
    
    const validRoomRegex = /^[a-zA-Z0-9_ ]+$/;
    if (!validRoomRegex.test(roomName)) {
      showToast('Room name can only contain letters, numbers, spaces, and underscores.', 'danger');
      return;
    }

    // Emit event to create room
    socket.emit('create-room', { roomName, description, category, username }, (response) => {
      if (response.success) {
        // Increment created rooms count in profile stats
        const createdCount = parseInt(localStorage.getItem('aura-created-rooms') || '0', 10);
        localStorage.setItem('aura-created-rooms', (createdCount + 1).toString());
        
        showToast(`Room "${roomName}" created! Joining...`, 'success');
        
        setTimeout(() => {
          joinRoomRedirect(roomName);
        }, 800000); // Set high just in case, but actually let's redirect instantly:
        joinRoomRedirect(roomName);
      } else {
        showToast(`Error: ${response.error}`, 'danger');
      }
    });
  });
});
