/**
 * Aura Chat Pro - Profile Page Functionality
 */

document.addEventListener('DOMContentLoaded', () => {
  // Validate login session
  checkAuth(true);

  // Current session credentials
  const username = localStorage.getItem('aura-username');
  const avatar = localStorage.getItem('aura-avatar');

  // DOM elements
  const profileAvatarDisplay = document.getElementById('profile-avatar-display');
  const profileNameDisplay = document.getElementById('profile-name-display');
  const editUsernameInput = document.getElementById('edit-username');
  const editAvatarGrid = document.getElementById('edit-avatar-grid');
  const editProfileForm = document.getElementById('edit-profile-form');
  
  const statTotalMessages = document.getElementById('stat-total-messages');
  const statCreatedRooms = document.getElementById('stat-created-rooms');
  const statJoinedRooms = document.getElementById('stat-joined-rooms');
  
  const prefThemeSelect = document.getElementById('pref-theme-select');
  const btnClearProfile = document.getElementById('btn-clear-profile');

  // Pre-fill user data fields
  profileNameDisplay.innerText = username;
  profileAvatarDisplay.innerHTML = getAvatarSvg(avatar);
  editUsernameInput.value = username;

  let selectedAvatar = avatar;

  // Render & bind profile avatars selection
  const avatarOptions = editAvatarGrid.querySelectorAll('.avatar-option');
  avatarOptions.forEach(opt => {
    const avatarName = opt.getAttribute('data-avatar');
    opt.innerHTML = getAvatarSvg(avatarName);

    // Highlight current avatar
    if (avatarName === avatar) {
      opt.classList.add('selected');
    }

    opt.addEventListener('click', () => {
      avatarOptions.forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selectedAvatar = avatarName;
      playSynthSound('send');
    });
  });

  // Populate stats values
  statTotalMessages.innerText = localStorage.getItem('aura-total-messages') || '0';
  statCreatedRooms.innerText = localStorage.getItem('aura-created-rooms') || '0';

  const joinedRoomsList = JSON.parse(localStorage.getItem('aura-joined-rooms') || '[]');
  if (joinedRoomsList.length > 0) {
    statJoinedRooms.innerHTML = '';
    joinedRoomsList.forEach(room => {
      const badge = document.createElement('span');
      badge.className = 'room-category';
      badge.style.background = 'rgba(139, 92, 246, 0.15)';
      badge.style.color = 'var(--accent-primary)';
      badge.innerText = `# ${room}`;
      statJoinedRooms.appendChild(badge);
    });
  }

  // Populate Theme select values
  const currentTheme = localStorage.getItem('aura-theme') || 'dark';
  prefThemeSelect.value = currentTheme;

  // Handle Theme dropdown changes
  prefThemeSelect.addEventListener('change', () => {
    const targetTheme = prefThemeSelect.value;
    document.documentElement.setAttribute('data-theme', targetTheme);
    localStorage.setItem('aura-theme', targetTheme);
    
    // Update navbar theme switch icon if present
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.innerHTML = targetTheme === 'dark' ? '☀️' : '🌙';
    }
    
    playSynthSound('system');
    showToast(`Theme updated to ${targetTheme} mode.`, 'success');
  });

  // Handle edit profile submission
  editProfileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newUsername = editUsernameInput.value.trim();
    
    if (newUsername.length < 3 || newUsername.length > 15) {
      showToast('Username must be between 3 and 15 characters.', 'danger');
      return;
    }

    const validUsernameRegex = /^[a-zA-Z0-9_ ]+$/;
    if (!validUsernameRegex.test(newUsername)) {
      showToast('Username can only contain letters, numbers, spaces, and underscores.', 'danger');
      return;
    }

    // Save
    localStorage.setItem('aura-username', newUsername);
    localStorage.setItem('aura-avatar', selectedAvatar);
    
    // Update remember me input matching values
    if (localStorage.getItem('aura-remember-checkbox') === 'true') {
      localStorage.setItem('aura-remembered-username', newUsername);
    }

    // Refresh UI display
    profileNameDisplay.innerText = newUsername;
    profileAvatarDisplay.innerHTML = getAvatarSvg(selectedAvatar);
    
    showToast('Profile credentials saved successfully!', 'success');
    playSynthSound('system');
  });

  // Handle clear profile (log out)
  btnClearProfile.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear your credentials and log out? All your session stats will be reset.')) {
      localStorage.removeItem('aura-username');
      localStorage.removeItem('aura-avatar');
      localStorage.removeItem('aura-remember-checkbox');
      localStorage.removeItem('aura-joined-rooms');
      localStorage.removeItem('aura-total-messages');
      localStorage.removeItem('aura-created-rooms');
      
      showToast('Signing out... Goodbye!', 'warning');
      playSynthSound('system');

      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1200);
    }
  });
});
