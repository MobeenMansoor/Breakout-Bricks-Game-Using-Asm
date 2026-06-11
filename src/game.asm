org 100h

section .text
    ; --- Initialization ---
    mov ax, 0013h   ; Set mode 13h (optional, headless)
    int 10h

    call init_game

main_loop:
    ; Read Input
    call read_input

    ; Update Logic
    call update_game

    ; Write State
    call write_state

    ; Frame delay (approx 16ms = 60fps for stable smooth I/O)
    call wait_frame

    ; Check if user pressed 'q' in DOS (for local exit)
    mov ah, 01h
    int 16h
    jz main_loop
    mov ah, 00h
    int 16h
    cmp al, 'q'
    jne main_loop

    ; --- Exit ---
    mov ax, 0003h   ; text mode
    int 10h
    mov ax, 4C00h
    int 21h

; ---------------------------------------------------------
; Initializes the game state (resets everything)
init_game:
    mov word [state_magic], 0BB00h
    
    ; Seed RNG
    mov ah, 2Ch
    int 21h
    mov byte [rng_seed], dl
    mov byte [rng_seed+1], dh
    
    ; Setup ball
    mov word [ball_x], 160 * 16
    mov word [ball_y], 150 * 16
    mov word [ball_dx], 32 ; 2.0 * 16
    mov word [ball_dy], -48 ; -3.0 * 16
    
    ; Setup paddle
    mov word [paddle_x], 135
    mov word [paddle_w], 50
    
    ; Stats
    mov word [score], 0
    mov byte [lives], 5
    mov byte [level], 1
    mov byte [game_state], 0 ; 0 = Menu state
    mov byte [combo], 1
    
    ; Random initial ball color
    call rand_color
    mov byte [ball_color], al
    
    ; Load level 1 bricks
    call load_level
    
    mov word [frame_num], 0
    ret

; ---------------------------------------------------------
; Random Number Generator (Returns 1-2, 1-4, or 1-6 based on level)
rand_color:
    mov ax, [rng_seed]
    mov cx, 25173
    mul cx
    add ax, 13849
    mov [rng_seed], ax
    
    mov al, [level]
    cmp al, 1
    je .max2
    cmp al, 2
    je .max4
    ; Level 3 or higher = 6 colors
    mov cx, 6
    jmp .calc
.max2:
    mov cx, 2
    jmp .calc
.max4:
    mov cx, 4
.calc:
    mov ax, [rng_seed]
    xor dx, dx
    div cx
    inc dl
    mov al, dl
    ret

; ---------------------------------------------------------
; Loads brick layout based on current [level]
; Brick values: 0=empty, 1-7=colored bricks, 99=unbreakable
load_level:
    push di
    push cx
    push ax
    push si

    mov al, [level]
    cmp al, 1
    je .level1
    cmp al, 2
    je .level2
    cmp al, 3
    je .level3
    jmp .level1  ; fallback

.level1:
    ; Level 1: Simple rows, random colors
    mov di, bricks
    mov cx, 50
.l1_loop:
    push cx
    call rand_color
    pop cx
    stosb
    loop .l1_loop
    jmp .level_done

.level2:
    ; Level 2: Checkerboard pattern with random colors
    mov di, bricks
    xor cx, cx      ; counter
.l2_loop:
    cmp cx, 50
    jge .level_done
    ; row = cx / 10, col = cx % 10
    mov ax, cx
    push cx
    mov cl, 10
    xor ah, ah
    div cl          ; al = row, ah = col
    ; checkerboard: if (row + col) is even => color, else => 0
    add al, ah
    test al, 1
    pop cx
    jnz .l2_empty
    
    push cx
    call rand_color
    pop cx
    mov [di], al
    jmp .l2_next
.l2_empty:
    mov byte [di], 0
.l2_next:
    inc di
    inc cx
    jmp .l2_loop

.level3:
    ; Level 3: Dense pattern with unbreakable blocks (99) in center
    mov di, bricks
    xor cx, cx
.l3_loop:
    cmp cx, 50
    jge .level_done
    
    ; check for unbreakable positions
    ; Row 2 (cx = 20..29), pos 3,4,5,6 (cx=23,24,25,26)
    cmp cx, 23
    je .l3_unbreakable
    cmp cx, 24
    je .l3_unbreakable
    cmp cx, 25
    je .l3_unbreakable
    cmp cx, 26
    je .l3_unbreakable
    
    push cx
    call rand_color
    pop cx
    mov [di], al
    jmp .l3_next

.l3_unbreakable:
    mov byte [di], 99
.l3_next:
    inc di
    inc cx
    jmp .l3_loop

.level_done:
    ; Whenever we load a level, pick a new valid ball color for that level
    call rand_color
    mov byte [ball_color], al
    
    pop si
    pop ax
    pop cx
    pop di
    ret

; ---------------------------------------------------------
; Read INPUT.BIN
read_input:
    ; Open file
    mov ah, 3Dh
    mov al, 0       ; read only
    mov dx, input_filename
    int 21h
    jc .read_fail
    mov bx, ax      ; file handle
    
    ; Read 4 bytes
    mov ah, 3Fh
    mov cx, 4
    mov dx, input_buffer
    int 21h
    
    ; Close file
    mov ah, 3Eh
    int 21h
    
.read_fail:
    ret

; ---------------------------------------------------------
; Write STATE.BIN
write_state:
    ; Calculate checksum (XOR of bytes 0-77)
    mov cx, 78
    mov si, state_buffer
    xor ax, ax      ; checksum accumulator
.calc_sum:
    xor al, [si]
    inc si
    loop .calc_sum
    mov word [state_checksum], ax

    ; Open/Create file
    mov ah, 3Ch
    mov cx, 0       ; normal attributes
    mov dx, state_filename
    int 21h
    jc .write_fail
    mov bx, ax      ; file handle
    
    ; Write 80 bytes
    mov ah, 40h
    mov cx, 80
    mov dx, state_buffer
    int 21h
    
    ; Close file
    mov ah, 3Eh
    int 21h
    
.write_fail:
    inc word [frame_num]
    ret

; ---------------------------------------------------------
; Update Game Logic
update_game:
    ; Input flags: [left, right, launch, pause]
    
    ; -- State Machine --
    cmp byte [game_state], 1 ; Playing
    je .state_playing
    cmp byte [game_state], 2 ; Launch
    je .state_launch
    cmp byte [game_state], 0 ; Menu
    je .state_menu
    cmp byte [game_state], 3 ; Gameover
    je .state_gameover
    cmp byte [game_state], 4 ; Level clear
    je .state_levelclear
    cmp byte [game_state], 5 ; Win
    je .state_win
    ret

.state_gameover:
.state_win:
    mov al, [input_buffer + 2] ; launch key
    cmp al, 1
    jne .end_update
    ; Play again - full reset
    call init_game
    jmp .end_update

.state_menu:
    mov al, [input_buffer + 2] ; launch key (space or start button)
    cmp al, 1
    jne .end_update
    ; Start game
    mov byte [game_state], 2
    jmp .end_update

.state_levelclear:
    mov al, [input_buffer + 2] ; launch key
    cmp al, 1
    jne .end_update
    ; Advance to next level
    inc byte [level]
    cmp byte [level], 4
    jge .you_win
    ; Reset lives
    mov byte [lives], 5
    ; Load next level, reset ball position
    call load_level
    mov byte [game_state], 2 ; Ball launch state
    ; Increase ball speed for higher levels
    call set_level_speed
    jmp .end_update
.you_win:
    mov byte [game_state], 5 ; Win!
    jmp .end_update

.state_launch:
    ; Move paddle
    call update_paddle
    
    ; Ball follows paddle
    mov ax, [paddle_x]
    add ax, 25 ; center of paddle
    shl ax, 4
    mov [ball_x], ax
    mov word [ball_y], 175 * 16
    
    ; Check launch
    mov al, [input_buffer + 2] ; launch key
    cmp al, 1
    jne .end_update
    
    ; Launch ball with level-appropriate speed
    mov byte [game_state], 1
    call set_level_speed
    jmp .end_update

.state_playing:
    call update_paddle
    call update_ball
    call check_collisions
    ; Check if all breakable bricks destroyed
    call check_level_complete
    
.end_update:
    ret

; ---------------------------------------------------------
; Set ball speed based on current level
set_level_speed:
    mov al, [level]
    cmp al, 1
    je .speed1
    cmp al, 2
    je .speed2
    ; Level 3 or higher
    mov word [ball_dx], 48 ; 3.0 * 16
    mov word [ball_dy], -64 ; -4.0 * 16
    ret
.speed1:
    mov word [ball_dx], 32 ; 2.0 * 16
    mov word [ball_dy], -48 ; -3.0 * 16
    ret
.speed2:
    mov word [ball_dx], 40 ; 2.5 * 16
    mov word [ball_dy], -56 ; -3.5 * 16
    ret

; ---------------------------------------------------------
; Check if all breakable bricks are destroyed
check_level_complete:
    mov cx, 50
    mov si, bricks
.check_brick:
    mov al, [si]
    cmp al, 0
    je .next_brick
    cmp al, 99      ; unbreakable doesn't count
    je .next_brick
    ; Found a breakable brick still alive
    ret
.next_brick:
    inc si
    loop .check_brick
    ; All breakable bricks gone -> level clear!
    mov byte [game_state], 4
    ret

; ---------------------------------------------------------
update_paddle:
    mov ax, [paddle_x]
    
    cmp byte [input_buffer + 0], 1 ; Left
    jne .check_right
    sub ax, 5
    cmp ax, 0
    jg .save_paddle
    mov ax, 0
    jmp .save_paddle

.check_right:
    cmp byte [input_buffer + 1], 1 ; Right
    jne .save_paddle
    add ax, 5
    mov dx, 320
    sub dx, [paddle_w]
    cmp ax, dx
    jl .save_paddle
    mov ax, dx

.save_paddle:
    mov [paddle_x], ax
    ret

; ---------------------------------------------------------
update_ball:
    mov ax, [ball_x]
    add ax, [ball_dx]
    mov [ball_x], ax
    
    mov bx, [ball_y]
    add bx, [ball_dy]
    mov [ball_y], bx
    ret

; ---------------------------------------------------------
check_collisions:
    ; Wall Collisions
    ; X limits: 0 .. 320 (12.4 format = 0 .. 320*16)
    mov ax, [ball_x]
    cmp ax, 3 * 16
    jg .check_right_wall
    mov word [ball_x], 3 * 16
    neg word [ball_dx]
    jmp .check_ceiling

.check_right_wall:
    cmp ax, 317 * 16
    jl .check_ceiling
    mov word [ball_x], 317 * 16
    neg word [ball_dx]

.check_ceiling:
    mov bx, [ball_y]
    cmp bx, 3 * 16
    jg .check_floor
    mov word [ball_y], 3 * 16
    neg word [ball_dy]
    jmp .paddle_collision

.check_floor:
    cmp bx, 200 * 16
    jl .paddle_collision
    
    ; Die
    dec byte [lives]
    cmp byte [lives], 0
    jg .respawn
    mov byte [game_state], 3 ; Game Over
    ret
.respawn:
    mov byte [game_state], 2 ; Launch state
    ret

.paddle_collision:
    ; Ball going down?
    mov cx, [ball_dy]
    cmp cx, 0
    jl .brick_collision
    
    ; Ball Y around 177 ?
    mov bx, [ball_y]
    sar bx, 4
    cmp bx, 175
    jl .brick_collision
    cmp bx, 185
    jg .brick_collision
    
    ; Ball X inside paddle ?
    mov ax, [ball_x]
    sar ax, 4
    mov dx, [paddle_x]
    sub dx, 3
    cmp ax, dx
    jl .brick_collision
    add dx, [paddle_w]
    add dx, 6
    cmp ax, dx
    jg .brick_collision
    
    ; Hit paddle
    neg word [ball_dy]
    ; Reset combo
    mov byte [combo], 1
    
    jmp .brick_collision

.brick_collision:
    ; Convert ball to pixel coords
    mov ax, [ball_x]
    sar ax, 4
    mov bx, [ball_y]
    sar bx, 4
    
    ; Brick area is X: 10..310, Y: 20..70
    ; 10 cols (w=30), 5 rows (h=10)
    cmp bx, 20
    jl .end_collision
    cmp bx, 69
    jg .end_collision
    cmp ax, 10
    jl .end_collision
    cmp ax, 309
    jg .end_collision
    
    sub bx, 20
    mov cx, 10
    mov ax, bx
    xor dx, dx
    div cx
    mov si, ax ; si = row
    
    mov ax, [ball_x]
    sar ax, 4
    sub ax, 10
    mov cx, 30
    xor dx, dx
    div cx
    mov di, ax ; di = col
    
    ; Calculate index = row * 10 + col
    mov ax, si
    mov cx, 10
    mul cx
    add ax, di
    mov bx, bricks
    add bx, ax
    
    ; Check if brick exists
    cmp byte [bx], 0
    je .end_collision
    
    ; Check if brick is unbreakable (type 99)
    cmp byte [bx], 99
    je .bounce_only
    
    ; Destroy the brick
    mov byte [bx], 0
    neg word [ball_dy] ; Bounce vertical
    
    ; Pick a new random color
    call rand_color
    mov [ball_color], al
    
    ; Add score
    mov cx, [score]
    mov al, [combo]
    xor ah, ah
    add cx, ax
    add cx, 10
    mov [score], cx
    
    ; Inc combo
    cmp byte [combo], 9
    jge .end_collision
    inc byte [combo]
    jmp .end_collision


.bounce_only:
    ; Unbreakable brick - just bounce
    neg word [ball_dy]
    jmp .end_collision

.end_collision:
    ret

; ---------------------------------------------------------
wait_frame:
    ; Wait for vertical retrace (VSYNC) to achieve smooth frame pacing
    mov dx, 03DAh
.wait_no_retrace:
    in al, dx
    test al, 8
    jnz .wait_no_retrace
.wait_retrace:
    in al, dx
    test al, 8
    jz .wait_retrace
    ret

section .data
    input_filename db 'INPUT.BIN', 0
    state_filename db 'STATE.BIN', 0
    
section .bss
    input_buffer resb 4
    rng_seed      resw 1
    
    ; --- State Structure (80 bytes) ---
    state_buffer:
    state_magic   resw 1    ; 00
    ball_x        resw 1    ; 02
    ball_y        resw 1    ; 04
    ball_dx       resw 1    ; 06
    ball_dy       resw 1    ; 08
    paddle_x      resw 1    ; 10
    paddle_w      resw 1    ; 12
    score         resw 1    ; 14
    lives         resb 1    ; 16
    level         resb 1    ; 17
    game_state    resb 1    ; 18
    combo         resb 1    ; 19
    bricks        resb 50   ; 20-69
    ball_color    resb 1    ; 70
    powerup_active resb 1   ; 71
    powerup_x     resw 1    ; 72
    powerup_y     resw 1    ; 74
    frame_num     resw 1    ; 76
    state_checksum resw 1   ; 78
