<!-- ═══════════════════════════════════════════════════════════════════════════ -->
<!-- ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ -->
<!--                     BREAKOUT: ASSEMBLY EDITION                           -->
<!-- ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ -->
<!-- ═══════════════════════════════════════════════════════════════════════════ -->

<!-- WAVING HEADER -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0d1117,50:1a1b4b,100:7B2FBE&height=120&section=header&animation=twinkling" width="100%"/>

<div align="center">
  <h1>🧱 BREAKOUT_ASM.exe 🧱</h1>
  <p><em><code>// A bare-metal, full-stack arcade experience written in x86 Assembly with a modern Web UI bridging the gap.</code></em></p>
</div>

<!-- TYPING ANIMATION -->
<div align="center">
  <a href="https://git.io/typing-svg">
    <img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=20&duration=3000&pause=1200&color=00F0FF&center=true&vCenter=true&multiline=false&repeat=true&random=false&width=700&height=30&lines=%24+nasm+-f+bin+game.asm+-o+game.com;%24+dosbox+-conf+dosbox.conf;%24+node+server%2Fserver.js;%24+INITIALIZING_GAME_LOOP...;%24+READY_PLAYER_ONE" alt="Terminal Typing SVG" />
  </a>
</div>

<br/>

<div align="center">
  <img src="https://img.shields.io/badge/Architecture-x86_16--bit-7B2FBE?style=for-the-badge&logo=intel&logoColor=00F0FF" />
  <img src="https://img.shields.io/badge/Language-Assembly-0d1117?style=for-the-badge&logo=assemblyscript&logoColor=00F0FF" />
  <img src="https://img.shields.io/badge/Backend-Node.js-0d1117?style=for-the-badge&logo=node.js&logoColor=00F0FF" />
  <img src="https://img.shields.io/badge/Frontend-HTML%2FJS-0d1117?style=for-the-badge&logo=javascript&logoColor=00F0FF" />
  <img src="https://img.shields.io/badge/Environment-DOSBox-0d1117?style=for-the-badge&logo=ms-dos&logoColor=00F0FF" />
</div>

<br/>

<!-- ═══════════════════════ ABOUT ═══════════════════════ -->

<div align="center">
  <h2>
    <img src="https://media.giphy.com/media/iY8CRBdQXODJSCERIr/giphy.gif" width="30" height="30"/>
    &nbsp; SYSTEM://OVERVIEW &nbsp;
    <img src="https://media.giphy.com/media/iY8CRBdQXODJSCERIr/giphy.gif" width="30" height="30"/>
  </h2>
</div>

This is not just another simple retro clone. **Breakout-Bricks-Game-Using-Asm** is an advanced integration project that takes a highly-optimized game loop written entirely in **16-bit x86 Assembly (NASM)** and connects it to a modern **Node.js backend** and a **Web-based GUI frontend**.

The assembly game engine runs headlessly inside **DOSBox**, computing game state, paddle collisions, physics, and reading inputs. The state is synchronized dynamically to a web browser via WebSockets, allowing the game to be played natively in a web browser while the heavy lifting is done by raw machine code.

<br/>

<!-- ═══════════════════════ ARCHITECTURE ═══════════════════════ -->

<div align="center">
  <h2>🧠 ARCHITECTURE.render() 🧠</h2>
</div>

```mermaid
graph TD
    A[x86 Assembly Engine \n game.asm] <-->|Binary File I/O \n STATE.BIN & INPUT.BIN| B(Node.js Server \n server.js)
    B <-->|WebSockets| C[Web Frontend \n JS / Canvas]
    C -->|User Input| B
    A -->|Physics & Logic| A
```

<br/>

<!-- ═══════════════════════ FEATURES ═══════════════════════ -->

<div align="center">
  <h2>⚡ FEATURES.list() ⚡</h2>
</div>

*   **Bare-Metal Physics:** Fast, smooth 60fps physics, collision detection, and bouncing logic written in 100% Assembly.
*   **Dynamic Levels:** Procedurally generated levels, checkerboard patterns, and unbreakable blocks loaded securely in raw memory.
*   **Real-time Web Bridge:** A Node.js backend parsing raw byte offsets from `STATE.BIN` to stream to the browser via WebSockets.
*   **Modern Display:** Frontend written in HTML5 Canvas and Javascript, bringing dark-themed aesthetic rendering to a low-level engine.

<br/>

<!-- ═══════════════════════ HOW TO RUN ═══════════════════════ -->

<div align="center">
  <h2>⚙️ DEPLOYMENT.init() ⚙️</h2>
</div>

### Prerequisites
1.  **NASM** (Netwide Assembler)
2.  **DOSBox** (for 16-bit emulation)
3.  **Node.js** (for the server)

### Build & Run Instructions

```bash
# 1. Install Node dependencies
npm install

# 2. Build the Assembly Game Engine
./build.bat

# 3. Start the Web Server
npm start
# (Server will listen for connections and launch DOSBox automatically)

# 4. Open the Web Frontend
# Open your browser and navigate to http://localhost:8080
```

<br/>

<!-- WAVING FOOTER -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:7B2FBE,50:1a1b4b,100:0d1117&height=120&section=footer&animation=twinkling" width="100%"/>
