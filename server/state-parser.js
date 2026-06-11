const fs = require('fs');

/**
 * Parses the 80-byte binary state from Assembly
 * @param {Buffer} buffer 
 */
function parseState(buffer) {
    if (!buffer || buffer.length < 80) return null;

    // Read magic bytes (0xBB00)
    const magic = buffer.readUInt16LE(0);
    if (magic !== 0xBB00) return null;

    // Calculate checksum (XOR of bytes 0-77)
    let checksum = 0;
    for (let i = 0; i < 78; i++) {
        checksum ^= buffer[i];
    }
    const expectedChecksum = buffer.readUInt16LE(78);
    if (checksum !== expectedChecksum) return null;

    // Parse fixed-point 12.4 values
    const ball_x = buffer.readInt16LE(2) / 16.0;
    const ball_y = buffer.readInt16LE(4) / 16.0;
    const ball_dx = buffer.readInt16LE(6) / 16.0;
    const ball_dy = buffer.readInt16LE(8) / 16.0;

    const paddle_x = buffer.readUInt16LE(10);
    const paddle_w = buffer.readUInt16LE(12);
    
    const score = buffer.readUInt16LE(14);
    const lives = buffer.readUInt8(16);
    const level = buffer.readUInt8(17);
    const state = buffer.readUInt8(18); // 0=menu, 1=playing, 2=ball_launch, 3=game_over, 4=level_clear, 5=win
    const combo = buffer.readUInt8(19);

    // Parse bricks (10x5 grid, 50 bytes)
    // Values: 0=empty, 1-5=colored bricks, 6=unbreakable
    const bricks = [];
    for (let i = 0; i < 50; i++) {
        bricks.push(buffer.readUInt8(20 + i));
    }

    // Ball color (1-5, matching brick colors)
    const ball_color = buffer.readUInt8(70);

    const powerup_active = buffer.readUInt8(71);
    const powerup_x = buffer.readUInt16LE(72);
    const powerup_y = buffer.readUInt16LE(74);
    
    const frame_num = buffer.readUInt16LE(76);

    return {
        ball: { x: ball_x, y: ball_y, dx: ball_dx, dy: ball_dy, color: ball_color },
        paddle: { x: paddle_x, width: paddle_w },
        game: { score, lives, level, state, combo, frame: frame_num },
        bricks: bricks,
        powerup: { type: 0, active: powerup_active, x: powerup_x, y: powerup_y }
    };
}

module.exports = { parseState };
