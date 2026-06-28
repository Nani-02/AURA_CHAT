/**
 * Aura Chat Pro - Real-Time Chat Dashboard client logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Authenticate user
  checkAuth(true);

  const username = localStorage.getItem('aura-username');
  const avatar = localStorage.getItem('aura-avatar');

  // Parse Room from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const currentRoom = urlParams.get('room');

  if (!currentRoom) {
    showToast('Invalid room name. Redirecting...', 'danger');
    setTimeout(() => {
      window.location.href = 'rooms.html';
    }, 1500);
    return;
  }

  // Set page headers
  document.getElementById('room-name-heading').innerText = currentRoom;
  document.title = `#${currentRoom} | Aura Chat Pro`;

  // Sidebar current user details
  document.getElementById('sidebar-user-name').innerText = username;
  document.getElementById('sidebar-user-avatar').innerHTML = getAvatarSvg(avatar);

  // Initialize Socket.IO connection
  const socket = io();

  // DOM Elements
  const messagesContainer = document.getElementById('chat-messages-container');
  const messageTextbox = document.getElementById('message-textbox');
  const sendMessageBtn = document.getElementById('send-message-btn');
  const sidebarRoomsList = document.getElementById('sidebar-rooms-list');
  const sidebarUsersList = document.getElementById('sidebar-users-list');
  const roomUsersCount = document.getElementById('room-users-count');
  const searchInput = document.getElementById('search-messages-input');
  
  // Mobile Sidebar elements
  const mobileSidebarToggle = document.getElementById('mobile-sidebar-toggle');
  const chatDashboard = document.getElementById('chat-dashboard');
  const sidebarOverlayBackdrop = document.getElementById('sidebar-overlay-backdrop');

  // Emojis Popover elements
  const emojiTriggerBtn = document.getElementById('emoji-trigger-btn');
  const emojiPopover = document.getElementById('emoji-popover');
  const emojiGrid = document.getElementById('emoji-grid');

  // File Upload elements
  const attachmentTriggerBtn = document.getElementById('attachment-trigger-btn');
  const attachmentFileInput = document.getElementById('attachment-file-input');

  // State Management
  const messageCache = [];
  const activeTypingUsers = new Map();
  let typingDebounceTimer = null;
  let isCurrentlyTyping = false;

  // Join Room
  socket.emit('join-room', { username, avatar, roomName: currentRoom }, (res) => {
    if (!res.success) {
      showToast(`Join room error: ${res.error}`, 'danger');
      setTimeout(() => {
        window.location.href = 'rooms.html';
      }, 2000);
    }
  });

  // Mobile sidebar controls
  if (mobileSidebarToggle && chatDashboard && sidebarOverlayBackdrop) {
    mobileSidebarToggle.addEventListener('click', () => {
      chatDashboard.classList.add('show-sidebar');
    });
    sidebarOverlayBackdrop.addEventListener('click', () => {
      chatDashboard.classList.remove('show-sidebar');
    });
  }

  // ==========================================
  // MESSAGE RENDERING & UTILITIES
  // ==========================================

  // Format timestamp (e.g. "12:44 PM")
  function formatTime(timestamp) {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  }

  // Render a message element to the container
  function appendMessageToFeed(msg, highlightKeyword = '') {
    const isOutgoing = msg.username === username && !msg.isSystem;
    
    if (msg.isSystem) {
      const sysNode = document.createElement('div');
      sysNode.className = 'message-system-log';
      sysNode.innerHTML = escapeHTML(msg.text);
      messagesContainer.appendChild(sysNode);
    } else {
      const bubbleWrapper = document.createElement('div');
      bubbleWrapper.className = `message-bubble-wrapper ${isOutgoing ? 'outgoing' : 'incoming'}`;
      
      let textContent = escapeHTML(msg.text);
      
      // If we are searching, highlight matching search text
      if (highlightKeyword && textContent.toLowerCase().includes(highlightKeyword.toLowerCase())) {
        const regex = new RegExp(`(${escapeRegex(highlightKeyword)})`, 'gi');
        textContent = textContent.replace(regex, '<span class="highlight-text">$1</span>');
      }

      // Format custom message bubble content
      bubbleWrapper.innerHTML = `
        <div class="message-sender-avatar">${getAvatarSvg(msg.avatar)}</div>
        <div class="message-content-box">
          <div class="message-meta-header">
            <span class="message-sender-name">${escapeHTML(msg.username)}</span>
            <span class="message-timestamp">${formatTime(msg.timestamp)}</span>
          </div>
          <div class="message-bubble">${textContent}</div>
        </div>
      `;
      
      messagesContainer.appendChild(bubbleWrapper);
    }
    
    // Auto-scroll messages
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Escape XML/HTML special characters to prevent XSS
  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  function escapeRegex(string) {
    return string.replace(/[/\-\\^$*+?.()|[\]{}]/g, '\\$&');
  }

  // ==========================================
  // SOCKET.IO LISTENERS
  // ==========================================

  // Receive message
  socket.on('message', (msg) => {
    messageCache.push(msg);
    appendMessageToFeed(msg, searchInput.value.trim());

    // Play sounds (only receive audio for other users' messages)
    if (msg.username !== username && !msg.isSystem) {
      playSynthSound('receive');
    }
  });

  // Receive typing notifications
  socket.on('typing', ({ username: typistName, id }) => {
    activeTypingUsers.set(id, typistName);
    updateTypingIndicator();
  });

  socket.on('stop-typing', ({ id }) => {
    activeTypingUsers.delete(id);
    updateTypingIndicator();
  });

  // Receive active room users details
  socket.on('room-users', ({ room, users }) => {
    if (room === currentRoom) {
      renderOnlineUsers(users);
    }
  });

  // Receive update for global rooms
  socket.on('rooms-list', (rooms) => {
    renderSidebarRooms(rooms);
  });

  // ==========================================
  // SIDEBAR RENDERING
  // ==========================================

  function renderOnlineUsers(users) {
    sidebarUsersList.innerHTML = '';
    roomUsersCount.innerText = users.length;

    users.forEach(u => {
      const item = document.createElement('li');
      item.className = 'sidebar-item';
      
      // Highlight current user
      const isSelf = u.username === username;
      
      item.innerHTML = `
        <div class="sidebar-item-info">
          <div class="sidebar-user-avatar">${getAvatarSvg(u.avatar)}</div>
          <span class="sidebar-item-label" style="${isSelf ? 'font-weight: 700; color: var(--accent-primary);' : ''}">
            ${escapeHTML(u.username)}${isSelf ? ' (You)' : ''}
          </span>
        </div>
        <span class="online-dot"></span>
      `;
      sidebarUsersList.appendChild(item);
    });
  }

  function renderSidebarRooms(rooms) {
    sidebarRoomsList.innerHTML = '';

    rooms.forEach(r => {
      const item = document.createElement('li');
      const isCurrent = r.name.toLowerCase() === currentRoom.toLowerCase();
      item.className = `sidebar-item ${isCurrent ? 'active' : ''}`;
      
      item.innerHTML = `
        <div class="sidebar-item-info">
          <span class="room-header-hash">#</span>
          <span class="sidebar-item-label">${escapeHTML(r.name)}</span>
        </div>
        <span class="room-count-badge" style="font-size: 11px;">
          ${r.onlineCount}
        </span>
      `;
      
      if (!isCurrent) {
        item.addEventListener('click', () => {
          playSynthSound('receive');
          window.location.href = `chat.html?room=${encodeURIComponent(r.name)}`;
        });
      }
      
      sidebarRoomsList.appendChild(item);
    });
  }

  // ==========================================
  // MESSAGE CONTROLS (SENDING / TYPING)
  // ==========================================

  function submitTextMessage() {
    const text = messageTextbox.value.trim();
    if (!text) return;

    // Emit message to server
    socket.emit('chat-message', text, (res) => {
      if (res && res.success) {
        // Track local message count in profile
        const totalMsgs = parseInt(localStorage.getItem('aura-total-messages') || '0', 10);
        localStorage.setItem('aura-total-messages', (totalMsgs + 1).toString());
      }
    });

    // Reset input
    messageTextbox.value = '';
    messageTextbox.style.height = '38px';
    
    // Stop typing immediately
    triggerStopTyping();
    
    // Play send chime
    playSynthSound('send');
  }

  // Keyboard events: Enter key sends message (Shift+Enter adds line break)
  messageTextbox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitTextMessage();
    }
  });

  sendMessageBtn.addEventListener('click', submitTextMessage);

  // Auto-resize input text area heights
  messageTextbox.addEventListener('input', () => {
    messageTextbox.style.height = 'auto';
    messageTextbox.style.height = Math.min(messageTextbox.scrollHeight, 120) + 'px';

    // Broadcast typing notification
    triggerTyping();
  });

  function triggerTyping() {
    if (!isCurrentlyTyping) {
      isCurrentlyTyping = true;
      socket.emit('typing');
    }
    
    // Reset typing debounce
    clearTimeout(typingDebounceTimer);
    typingDebounceTimer = setTimeout(() => {
      triggerStopTyping();
    }, 2000);
  }

  function triggerStopTyping() {
    if (isCurrentlyTyping) {
      isCurrentlyTyping = false;
      socket.emit('stop-typing');
    }
    clearTimeout(typingDebounceTimer);
  }

  // Render typing names description bar
  const typingStatusContainer = document.getElementById('typing-status-container');
  
  function updateTypingIndicator() {
    typingStatusContainer.innerHTML = '';
    
    if (activeTypingUsers.size === 0) return;
    
    const typists = Array.from(activeTypingUsers.values());
    let typingText = '';
    
    if (typists.length === 1) {
      typingText = `<strong>${escapeHTML(typists[0])}</strong> is typing`;
    } else if (typists.length === 2) {
      typingText = `<strong>${escapeHTML(typists[0])}</strong> and <strong>${escapeHTML(typists[1])}</strong> are typing`;
    } else {
      typingText = 'Several users are typing';
    }

    typingStatusContainer.innerHTML = `
      <div class="typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <span>${typingText}</span>
    `;
  }

  // ==========================================
  // EMOJI PANEL CAPABILITY
  // ==========================================

  const AURA_EMOJIS = ['😀','😂','😍','👍','🔥','🎉','💻','🎮','🎵','🎬','✨','👏','❤️','🙌','🤔','😎','🚀','🤖','🍔','💡'];
  
  // Populate emoji selector popup
  AURA_EMOJIS.forEach(emoji => {
    const btn = document.createElement('button');
    btn.className = 'emoji-btn-item';
    btn.innerText = emoji;
    
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Insert emoji at cursor position
      const startPos = messageTextbox.selectionStart;
      const endPos = messageTextbox.selectionEnd;
      const val = messageTextbox.value;
      
      messageTextbox.value = val.substring(0, startPos) + emoji + val.substring(endPos);
      messageTextbox.focus();
      
      // Move cursor right after the emoji
      messageTextbox.selectionStart = messageTextbox.selectionEnd = startPos + emoji.length;
      
      emojiPopover.classList.remove('show');
    });
    
    emojiGrid.appendChild(btn);
  });

  // Toggle emoji popup view
  emojiTriggerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    emojiPopover.classList.toggle('show');
  });

  // Close emoji popup clicking outside
  document.addEventListener('click', (e) => {
    if (!emojiPopover.contains(e.target) && e.target !== emojiTriggerBtn) {
      emojiPopover.classList.remove('show');
    }
  });

  // ==========================================
  // REAL-TIME MESSAGES SEARCH & FILTER
  // ==========================================

  searchInput.addEventListener('input', () => {
    const keyword = searchInput.value.trim().toLowerCase();
    
    // Clear feed nodes
    messagesContainer.innerHTML = '';
    
    if (!keyword) {
      // Re-render all cached messages normally
      messageCache.forEach(msg => appendMessageToFeed(msg));
      return;
    }

    // Filter message content
    const matchedMessages = messageCache.filter(msg => 
      msg.isSystem ? false : msg.text.toLowerCase().includes(keyword)
    );
    
    if (matchedMessages.length === 0) {
      messagesContainer.innerHTML = `
        <div class="message-system-log" style="background: rgba(239, 68, 68, 0.08); border-color: rgba(239, 68, 68, 0.15); color: var(--danger);">
          No messages match "${escapeHTML(searchInput.value)}"
        </div>
      `;
      return;
    }

    // Render filtered matching messages with highlights
    matchedMessages.forEach(msg => appendMessageToFeed(msg, keyword));
  });

  // ==========================================
  // SIMULATED ATTACHMENTS CAPABILITY
  // ==========================================

  attachmentTriggerBtn.addEventListener('click', () => {
    attachmentFileInput.click();
  });

  attachmentFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size limit: Let's restrict simulated uploads to 10MB
    const sizeKB = (file.size / 1024).toFixed(1);
    if (file.size > 10 * 1024 * 1024) {
      showToast('File is too large (limit is 10MB).', 'danger');
      return;
    }

    showToast(`📤 Simulated uploading: ${file.name} (${sizeKB} KB)...`, 'info');
    
    // Disable input while "uploading"
    attachmentTriggerBtn.disabled = true;

    setTimeout(() => {
      // Send message with file name
      socket.emit('chat-message', `📁 Simulated Upload: [${file.name}] (${sizeKB} KB)`, (res) => {
        if (res && res.success) {
          const totalMsgs = parseInt(localStorage.getItem('aura-total-messages') || '0', 10);
          localStorage.setItem('aura-total-messages', (totalMsgs + 1).toString());
        }
      });

      showToast(`✅ Upload completed!`, 'success');
      attachmentTriggerBtn.disabled = false;
      attachmentFileInput.value = ''; // clear input
    }, 1500);
  });
});
