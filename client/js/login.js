/**
 * Aura Chat Pro - Login Page Functionality
 */

document.addEventListener('DOMContentLoaded', () => {
  // Check if user is already logged in (redirect to rooms if so)
  checkAuth(false);

  const loginForm = document.getElementById('login-form');
  const usernameInput = document.getElementById('username');
  const rememberCheckbox = document.getElementById('remember-me');
  const avatarGrid = document.getElementById('avatar-grid');
  
  let selectedAvatar = 'astronaut';

  // Populate avatar options with inline SVGs from app.js
  const avatarOptions = avatarGrid.querySelectorAll('.avatar-option');
  avatarOptions.forEach(opt => {
    const avatarName = opt.getAttribute('data-avatar');
    // Call global function from app.js
    opt.innerHTML = getAvatarSvg(avatarName);

    // Click handler to select avatar
    opt.addEventListener('click', () => {
      avatarOptions.forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selectedAvatar = avatarName;
      playSynthSound('send'); // soft bubble chirp
    });
  });

  // Pre-fill username if remembered previously
  const rememberedUsername = localStorage.getItem('aura-remembered-username');
  if (rememberedUsername) {
    usernameInput.value = rememberedUsername;
    rememberCheckbox.checked = true;
  }

  // Handle Login submission
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const username = usernameInput.value.trim();
    
    // Validation
    if (username.length < 3 || username.length > 15) {
      showToast('Username must be between 3 and 15 characters.', 'danger');
      return;
    }
    
    const validUsernameRegex = /^[a-zA-Z0-9_ ]+$/;
    if (!validUsernameRegex.test(username)) {
      showToast('Username can only contain letters, numbers, spaces, and underscores.', 'danger');
      return;
    }

    // Save user info to local storage
    localStorage.setItem('aura-username', username);
    localStorage.setItem('aura-avatar', selectedAvatar);
    
    // Manage remember me logic
    if (rememberCheckbox.checked) {
      localStorage.setItem('aura-remembered-username', username);
      localStorage.setItem('aura-remember-checkbox', 'true');
    } else {
      localStorage.removeItem('aura-remembered-username');
      localStorage.setItem('aura-remember-checkbox', 'false');
    }

    // Initialize metrics if not present
    if (!localStorage.getItem('aura-created-rooms')) {
      localStorage.setItem('aura-created-rooms', '0');
    }
    if (!localStorage.getItem('aura-total-messages')) {
      localStorage.setItem('aura-total-messages', '0');
    }
    
    // Add join room tracking log
    const roomsJoined = JSON.parse(localStorage.getItem('aura-joined-rooms') || '[]');
    localStorage.setItem('aura-joined-rooms', JSON.stringify(roomsJoined));

    showToast(`Welcome back, ${username}! Redirecting to lobby...`, 'success');
    
    // Proceed to Rooms selection
    setTimeout(() => {
      window.location.href = 'rooms.html';
    }, 1000);
  });
});
