const pptxgen = require('pptxgenjs');

let pptx = new pptxgen();

// Slide 1: Title
let slide1 = pptx.addSlide();
slide1.addText('Breakout: 16-bit Assembly & Web Frontend', { x: 1, y: 1.5, w: '80%', h: 1, fontSize: 36, bold: true, align: 'center' });
slide1.addText('A Computer Organization and Assembly Language (COAL) Project', { x: 1, y: 2.5, w: '80%', h: 1, fontSize: 24, align: 'center' });

// Slide 2: Project Overview
let slide2 = pptx.addSlide();
slide2.addText('Project Overview', { x: 0.5, y: 0.5, w: '90%', fontSize: 28, bold: true });
slide2.addText([
    { text: 'Architecture:\n', options: { bold: true } },
    { text: '• Backend: 16-bit NASM Assembly running in DOSBox.\n' },
    { text: '• Frontend: HTML/CSS/JS served by a Node.js server.\n' },
    { text: '• Communication: File I/O (INPUT.BIN, STATE.BIN) bridged to WebSockets.' }
], { x: 0.5, y: 1.5, w: '90%', fontSize: 20 });

// Slide 3: COAL Concepts Used (1/2)
let slide3 = pptx.addSlide();
slide3.addText('COAL Concepts Used (1/2)', { x: 0.5, y: 0.5, w: '90%', fontSize: 28, bold: true });
slide3.addText([
    { text: '1. Registers:\n', options: { bold: true } },
    { text: '   Used for calculations, data movement, and memory addressing (e.g., AX, CX, SI, DI).\n' },
    { text: '2. Interrupts:\n', options: { bold: true } },
    { text: '   • BIOS INT 10h: Video mode selection.\n' },
    { text: '   • BIOS INT 16h: Keyboard input (local fallback).\n' },
    { text: '   • DOS INT 21h: System services (File I/O, RNG seed, exit).\n' },
    { text: '3. Memory Segments:\n', options: { bold: true } },
    { text: '   Structuring code and data into .text, .data, and .bss sections.' }
], { x: 0.5, y: 1.5, w: '90%', fontSize: 20 });

// Slide 4: COAL Concepts Used (2/2)
let slide4 = pptx.addSlide();
slide4.addText('COAL Concepts Used (2/2)', { x: 0.5, y: 0.5, w: '90%', fontSize: 28, bold: true });
slide4.addText([
    { text: '4. File I/O:\n', options: { bold: true } },
    { text: '   Opening, reading, and writing binary files (INPUT.BIN / STATE.BIN) for inter-process communication.\n' },
    { text: '5. Control Flow & Loops:\n', options: { bold: true } },
    { text: '   Using conditional jumps (je, jne, jg, jl) and the loop instruction for the game loop and collision checking.\n' },
    { text: '6. Arithmetic & Logic:\n', options: { bold: true } },
    { text: '   mul, div, xor, bitwise shifts (shl, sar) used for physics, bounds, and RNG.\n' },
    { text: '7. Hardware Port I/O:\n', options: { bold: true } },
    { text: '   Direct port access (in al, 03DAh) to wait for VSYNC, ensuring smooth frame pacing.' }
], { x: 0.5, y: 1.5, w: '90%', fontSize: 20 });

// General Procedure 1: File-Based Controls
let slide5 = pptx.addSlide();
slide5.addText('General Procedure', { x: 0.5, y: 0.5, w: '90%', fontSize: 28, bold: true });
slide5.addText([
    { text: 'File-Based Controls:\n', options: { bold: true } },
    { text: 'The game reads player movements from a file called INPUT.BIN and constantly saves the entire game state (score, brick layouts, ball position) into a file called STATE.BIN.' }
], { x: 0.5, y: 1.5, w: '90%', fontSize: 20 });

// General Procedure 2: Fixed-Point Physics
let slide6 = pptx.addSlide();
slide6.addText('General Procedure', { x: 0.5, y: 0.5, w: '90%', fontSize: 28, bold: true });
slide6.addText([
    { text: 'Fixed-Point Physics:\n', options: { bold: true } },
    { text: 'To keep the ball moving smoothly without using complex floating-point numbers, the code multiplies all pixel coordinates by 16 using binary shifting.' }
], { x: 0.5, y: 1.5, w: '90%', fontSize: 20 });

// General Procedure 3: Array Map Layouts
let slide7 = pptx.addSlide();
slide7.addText('General Procedure', { x: 0.5, y: 0.5, w: '90%', fontSize: 28, bold: true });
slide7.addText([
    { text: 'Array Map Layouts:\n', options: { bold: true } },
    { text: 'The game stores the brick layout in a 50-byte memory space (bricks), where different numbers represent different brick colors, empty spaces (0), or unbreakable blocks (99).' }
], { x: 0.5, y: 1.5, w: '90%', fontSize: 20 });

// General Procedure 4: Coordinate Math for Collisions
let slide8 = pptx.addSlide();
slide8.addText('General Procedure', { x: 0.5, y: 0.5, w: '90%', fontSize: 28, bold: true });
slide8.addText([
    { text: 'Coordinate Math for Collisions:\n', options: { bold: true } },
    { text: 'To check if the ball hit a brick, the code divides the ball\'s current pixel position by the width and height of a brick to pinpoint the exact memory address of that brick.' }
], { x: 0.5, y: 1.5, w: '90%', fontSize: 20 });

// General Procedure 5: Hardware Synchronization
let slide9 = pptx.addSlide();
slide9.addText('General Procedure', { x: 0.5, y: 0.5, w: '90%', fontSize: 28, bold: true });
slide9.addText([
    { text: 'Hardware Synchronization:\n', options: { bold: true } },
    { text: 'The code directly monitors the computer\'s VGA graphics card port (03DAh) to wait for the screen to refresh, forcing the assembly loop to run at a stable 60 frames per second.' }
], { x: 0.5, y: 1.5, w: '90%', fontSize: 20 });

// Slide 10: Conclusion
let slide10 = pptx.addSlide();
slide10.addText('Summary', { x: 0.5, y: 0.5, w: '90%', fontSize: 28, bold: true });
slide10.addText([
    { text: 'The project successfully demonstrates how low-level assembly code can be interfaced with modern web technologies, highlighting key COAL concepts like interrupts, file I/O, memory management, and hardware polling in a functional game.' }
], { x: 0.5, y: 1.5, w: '90%', fontSize: 20 });

pptx.writeFile({ fileName: 'Coal_Project_Presentation_v2.pptx' }).then(fileName => {
    console.log(`Created presentation: ${fileName}`);
});
