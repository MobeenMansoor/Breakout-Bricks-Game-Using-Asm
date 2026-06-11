class WSClient {
    constructor(onStateUpdate, onConnect, onDisconnect) {
        this.socket = null;
        this.onStateUpdate = onStateUpdate;
        this.onConnect = onConnect;
        this.onDisconnect = onDisconnect;
        this.reconnectTimeout = null;
        
        // Input state to send to server
        this.input = {
            left: false,
            right: false,
            launch: false,
            pause: false
        };
        
        this.setupKeyboard();
    }

    connect() {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = window.location.host || 'localhost:8080';
        
        try {
            this.socket = new WebSocket(`${protocol}//${host}`);
            
            this.socket.onopen = () => {
                console.log('Connected to server');
                if (this.onConnect) this.onConnect();
                
                // Start input polling loop
                this.inputInterval = setInterval(() => this.sendInput(), 16);
            };
            
            this.socket.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === 'state') {
                        if (this.onStateUpdate) this.onStateUpdate(data.state);
                    }
                } catch (e) {
                    console.error('Error parsing message:', e);
                }
            };
            
            this.socket.onclose = () => {
                console.log('Disconnected from server');
                if (this.onDisconnect) this.onDisconnect();
                clearInterval(this.inputInterval);
                
                // Try to reconnect
                clearTimeout(this.reconnectTimeout);
                this.reconnectTimeout = setTimeout(() => this.connect(), 2000);
            };
            
            this.socket.onerror = (err) => {
                console.error('WebSocket error:', err);
                this.socket.close();
            };
        } catch (e) {
            console.error('Connection failed:', e);
            this.reconnectTimeout = setTimeout(() => this.connect(), 2000);
        }
    }

    setupKeyboard() {
        window.addEventListener('keydown', (e) => {
            switch(e.code) {
                case 'ArrowLeft':
                case 'KeyA':
                    this.input.left = true;
                    e.preventDefault();
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.input.right = true;
                    e.preventDefault();
                    break;
                case 'Space':
                    this.input.launch = true;
                    e.preventDefault();
                    break;
                case 'KeyP':
                case 'Escape':
                    this.input.pause = true;
                    e.preventDefault();
                    break;
            }
        });

        window.addEventListener('keyup', (e) => {
            switch(e.code) {
                case 'ArrowLeft':
                case 'KeyA':
                    this.input.left = false;
                    e.preventDefault();
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.input.right = false;
                    e.preventDefault();
                    break;
                case 'Space':
                    this.input.launch = false;
                    e.preventDefault();
                    break;
                case 'KeyP':
                case 'Escape':
                    this.input.pause = false;
                    e.preventDefault();
                    break;
            }
        });
    }

    sendInput() {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify({
                type: 'input',
                ...this.input
            }));
        }
    }
}
