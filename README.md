# Aura Chat Pro ⚡

Aura Chat Pro is a premium, production-ready Multi-Page Real-Time Chat Application featuring a modern, highly aesthetic interface inspired by Discord, Slack, and Microsoft Teams. Developed using Node.js, Express, Socket.IO, and CSS3 Glassmorphic Styling.

---

## 🚀 Project Overview

Aura Chat Pro allows users to join custom or pre-existing real-time chat channels, track active participants, view typing animations, receive audio-synthesized alerts, search through dynamic room histories, and manage user preferences (like Dark/Light themes and usernames) that persist across sessions.

---

## 🎨 Core Features

- **Multi-Room Framework**: Join default community rooms (Coding, Gaming, Music, Movies, General Chat) or deploy custom rooms.
- **Real-Time Data Sync**: Powered by Socket.IO, message delivery, typing indicator cascades, and active member list changes occur instantly.
- **Glassmorphic Theme Customizer**: Aesthetic dark & light modes built using CSS custom properties with real-time switching capability and local storage caching.
- **Dynamic Messages Search**: Real-time keyword filter inside room chat logs that highlights matching text structures.
- **Web Audio Sound Effects**: Low-latency synthesized sound cues for sent messages, incoming notifications, and theme adjustments.
- **Simulated File Uploads**: Upload files up to 10MB; visual feedback indicators simulate multi-part uploads directly within the room feed.
- **Avatar Workspace**: Choice of 8 pre-designed vector avatars powered by inline SVG rendering so images never fail to load.

---

## 📂 Folder Structure

```text
Aura-Chat-Pro/
│
├── client/
│   ├── index.html       # Landing / Home Page
│   ├── login.html       # Login / Avatar Selector Page
│   ├── rooms.html       # Rooms Board / Creation Page
│   ├── chat.html        # Main Chat Dashboard Page
│   ├── profile.html     # User Settings & Stats Page
│   ├── about.html       # Technical & Architecture Page
│   ├── contact.html     # Developer Portfolio & Feedback Form
│   │
│   ├── css/
│   │   ├── style.css    # Core Styling & Tokens
│   │   ├── chat.css     # Chat Page Panels & Bubbles layout
│   │   └── responsive.css # Media Breakpoints for devices
│   │
│   └── js/
│       ├── app.js       # Audio Synth & Global Theme Helpers
│       ├── login.js     # Nickname validation controls
│       ├── rooms.js     # Rooms listing & count logic
│       ├── chat.js      # Socket IO chat logic & Search
│       └── profile.js   # User stats & danger zone logout
│
├── server/
│   ├── server.js        # Server Bootstrapper & Static router
│   ├── socket.js        # Sockets Events Coordinator
│   ├── users.js         # User state repository
│   └── rooms.js         # Room state repository
│
├── package.json         # Dependency mapping
├── README.md            # Project manual
└── .gitignore           # Ignored assets
```

---

## 🛠️ Technologies Used

- **Runtime**: [Node.js](https://nodejs.org)
- **Framework**: [Express.js](https://expressjs.com)
- **Sockets Protocol**: [Socket.IO](https://socket.io)
- **Styles & Layout**: CSS3 custom layout grids, variables, animations, and typography.
- **Audio Feedback**: HTML5 Web Audio API.

---

## 💻 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/Aura-Chat-Pro.git
   cd Aura-Chat-Pro
   ```

2. **Install node dependencies**:
   ```bash
   npm install
   ```

3. **Start the application**:
   ```bash
   npm start
   ```
   *For development environment auto-restarts:*
   ```bash
   npm run dev
   ```

4. **Navigate in Browser**:
   Open [http://localhost:3000](http://localhost:3000) inside your web browser.

---

## ⚡ Future Enhancements

- **Persistent Databases**: Integrate MongoDB/PostgreSQL to persist room registries and message history.
- **Actual File Storage**: Mount AWS S3 bucket mappings to enable raw file downloads and image sharing.
- **Direct Messages (DMs)**: Establish point-to-point sockets encryption channels for custom 1-on-1 private messaging.
- **Voice/Video Calling**: Leverage WebRTC channels to build live voice chat grids.

---

## 🧑‍💻 Developer Information

- **Project Name**: Aura Chat Pro (Multi-Page Real-Time Chat Application)
- **Developer Profile**: Senior Full Stack Software Engineer pair-programmer.
- **GitHub**: [github.com](https://github.com)
- **LinkedIn**: [linkedin.com](https://linkedin.com)
