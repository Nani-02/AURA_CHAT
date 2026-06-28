/**
 * Aura Chat Pro - Global Utilities
 * Theme Handling, Audio Synthesizer, Toast Notifications, Inline SVGs Avatars
 */

// ==========================================
// THEME MANAGER
// ==========================================
function initTheme() {
  const savedTheme = localStorage.getItem('aura-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  // Set theme switch icon or button state if available on page
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.innerHTML = savedTheme === 'dark' ? '☀️' : '🌙';
  }
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('aura-theme', newTheme);
  
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.innerHTML = newTheme === 'dark' ? '☀️' : '🌙';
  }
  
  // Play soft tone
  playSynthSound('system');
}

// ==========================================
// WEB AUDIO SYNTHESIZER (Notification Sounds)
// ==========================================
let audioCtx = null;

function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

/**
 * Play a synthesized sound effect using Web Audio API
 * @param {string} type - 'send', 'receive', 'system'
 */
function playSynthSound(type) {
  try {
    initAudioContext();
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    const now = audioCtx.currentTime;
    
    if (type === 'send') {
      // Soft high pitch bubble chirp
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
      
      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'receive') {
      // Pleasant double tone
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      
      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.setValueAtTime(0.15, now + 0.08);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'system') {
      // Gentle notification chime
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now); // A4
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
      
      gainNode.gain.setValueAtTime(0.08, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      
      osc.start(now);
      osc.stop(now + 0.3);
    }
  } catch (error) {
    console.warn('Audio feedback failed or not supported:', error);
  }
}

// ==========================================
// TOAST NOTIFICATIONS SYSTEM
// ==========================================
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  
  const toast = document.createElement('div');
  toast.className = `toast-message ${type}`;
  
  let icon = '🔔';
  if (type === 'success') icon = '✅';
  if (type === 'danger') icon = '❌';
  if (type === 'warning') icon = '⚠️';
  
  toast.innerHTML = `
    <div class="toast-icon">${icon}</div>
    <div class="toast-body">${message}</div>
  `;
  
  container.appendChild(toast);
  
  // Trigger entry animation
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  // Play sound depending on notification type
  playSynthSound('system');
  
  // Clear toast after timeout
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 4000);
}

// ==========================================
// INLINE SVG AVATARS GENERATOR
// ==========================================
const AVATAR_TEMPLATES = {
  astronaut: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" fill="#6366f1"/>
    <circle cx="50" cy="50" r="30" fill="#f8fafc" stroke="#312e81" stroke-width="3"/>
    <rect x="35" y="38" width="30" height="20" rx="6" fill="#1e1b4b"/>
    <circle cx="42" cy="45" r="3" fill="#38bdf8"/>
    <path d="M40 78 C 45 74, 55 74, 60 78" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" fill="none"/>
    <circle cx="20" cy="30" r="3" fill="#e0e7ff" opacity="0.6"/>
    <circle cx="80" cy="65" r="4" fill="#e0e7ff" opacity="0.6"/>
  </svg>`,
  phoenix: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" fill="#ec4899"/>
    <path d="M50 20 L65 45 L50 38 L35 45 Z" fill="#f59e0b"/>
    <path d="M50 35 L75 70 L50 55 L25 70 Z" fill="#ef4444"/>
    <circle cx="50" cy="45" r="8" fill="#facc15"/>
    <circle cx="48" cy="44" r="1.5" fill="#000"/>
    <circle cx="52" cy="44" r="1.5" fill="#000"/>
  </svg>`,
  nerd: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" fill="#8b5cf6"/>
    <circle cx="50" cy="46" r="24" fill="#ffedd5"/>
    <rect x="32" y="38" width="16" height="12" rx="2" fill="none" stroke="#000" stroke-width="3"/>
    <rect x="52" y="38" width="16" height="12" rx="2" fill="none" stroke="#000" stroke-width="3"/>
    <line x1="48" y1="44" x2="52" y2="44" stroke="#000" stroke-width="3"/>
    <path d="M 40 58 Q 50 68 60 58" stroke="#000" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M 28 32 C 34 22, 66 22, 72 32" stroke="#431407" stroke-width="8" stroke-linecap="round" fill="none"/>
  </svg>`,
  hacker: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" fill="#0f172a"/>
    <circle cx="50" cy="50" r="32" fill="#22c55e" opacity="0.1" stroke="#22c55e" stroke-width="2"/>
    <path d="M30 45 L50 25 L70 45 L62 75 L38 75 Z" fill="#1e293b" stroke="#22c55e" stroke-width="3"/>
    <rect x="42" y="42" width="16" height="6" fill="#22c55e"/>
    <text x="50" y="65" fill="#22c55e" font-family="monospace" font-size="12" font-weight="bold" text-anchor="middle">&lt;/&gt;</text>
  </svg>`,
  kitty: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" fill="#f43f5e"/>
    <path d="M30 35 L40 50 L20 60 Z" fill="#ffe4e6"/>
    <path d="M70 35 L80 60 L60 50 Z" fill="#ffe4e6"/>
    <circle cx="50" cy="58" r="25" fill="#fff"/>
    <ellipse cx="40" cy="54" rx="3" ry="4" fill="#0f172a"/>
    <ellipse cx="60" cy="54" rx="3" ry="4" fill="#0f172a"/>
    <polygon points="50,60 46,57 54,57" fill="#fda4af"/>
    <path d="M 44 65 Q 50 70 56 65" stroke="#fda4af" stroke-width="2" fill="none"/>
  </svg>`,
  dj: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" fill="#06b6d4"/>
    <circle cx="50" cy="50" r="24" fill="#111827"/>
    <path d="M 28 50 A 22 22 0 0 1 72 50" fill="none" stroke="#fda4af" stroke-width="6"/>
    <rect x="23" y="45" width="8" height="16" rx="3" fill="#f43f5e"/>
    <rect x="69" y="45" width="8" height="16" rx="3" fill="#f43f5e"/>
    <line x1="35" y1="50" x2="65" y2="50" stroke="#fda4af" stroke-width="2"/>
    <circle cx="50" cy="50" r="6" fill="#06b6d4"/>
  </svg>`,
  wizard: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" fill="#1d4ed8"/>
    <polygon points="50,15 25,50 75,50" fill="#1e1b4b" stroke="#fda4af" stroke-width="2"/>
    <circle cx="50" cy="62" r="18" fill="#ffedd5"/>
    <path d="M 38 65 Q 50 82 62 65" fill="#fff"/>
    <polygon points="50,22 46,30 54,30" fill="#fbbf24"/>
    <polygon points="50,38 48,42 52,42" fill="#fbbf24"/>
    <circle cx="45" cy="58" r="2" fill="#000"/>
    <circle cx="55" cy="58" r="2" fill="#000"/>
  </svg>`,
  robo: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" fill="#4b5563"/>
    <rect x="30" y="32" width="40" height="36" rx="8" fill="#cbd5e1" stroke="#1e293b" stroke-width="3"/>
    <rect x="38" y="42" width="10" height="10" rx="2" fill="#06b6d4"/>
    <rect x="52" y="42" width="10" height="10" rx="2" fill="#06b6d4"/>
    <circle cx="43" cy="47" r="2" fill="#fff"/>
    <circle cx="57" cy="47" r="2" fill="#fff"/>
    <rect x="42" y="58" width="16" height="4" rx="1" fill="#475569"/>
    <line x1="50" y1="32" x2="50" y2="18" stroke="#1e293b" stroke-width="3"/>
    <circle cx="50" cy="16" r="5" fill="#f43f5e"/>
  </svg>`,
  system: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" rx="50" fill="rgba(139, 92, 246, 0.15)"/>
    <circle cx="50" cy="50" r="35" fill="none" stroke="#8b5cf6" stroke-width="3" stroke-dasharray="10, 5"/>
    <text x="50" y="57" fill="#8b5cf6" font-family="'Outfit', sans-serif" font-size="22" font-weight="bold" text-anchor="middle">⚙️</text>
  </svg>`
};

/**
 * Returns raw SVG string for a given avatar template
 * @param {string} avatarName - Name of the avatar type
 */
function getAvatarSvg(avatarName) {
  return AVATAR_TEMPLATES[avatarName] || AVATAR_TEMPLATES['system'];
}

/**
 * Check if user is authenticated (username is in localStorage)
 * Redirect to login page if target page requires authorization
 */
function checkAuth(required = true) {
  const username = localStorage.getItem('aura-username');
  if (required && !username) {
    window.location.href = 'login.html';
  } else if (!required && username) {
    // If user is already logged in and accesses login page, send to rooms
    window.location.href = 'rooms.html';
  }
}

// Global hook: Initialize theme on DOM content load
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  
  // Set up event listeners for togglers
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }
  
  // Set up mobile nav menu toggling
  const navToggle = document.getElementById('mobile-nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });
  }
  
  // Auto-fill custom inline SVGs in placeholder nodes
  document.querySelectorAll('[data-avatar-svg]').forEach(el => {
    const name = el.getAttribute('data-avatar-svg');
    el.innerHTML = getAvatarSvg(name);
  });
});
