// Logger utility for tracking all actions
class Logger {
    constructor() {
        this.logs = [];
        this.isReady = false;
        
        // Wait for Firebase to be ready
        window.addEventListener('firebaseReady', () => {
            this.isReady = true;
        });
    }

    log(level, action, data = {}) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            level: level,
            action: action,
            data: data,
            user: (this.isReady && window.auth && window.auth.currentUser) ? window.auth.currentUser.email : 'anonymous'
        };
        
        this.logs.push(logEntry);
        console.log(`[${level}] ${action}:`, data);
        
        // Store in localStorage for persistence
        localStorage.setItem('appLogs', JSON.stringify(this.logs));
        
        // Also store in Firebase for admin access (if available)
        if (this.isReady && window.db && window.auth && window.auth.currentUser) {
            window.db.collection('logs').add(logEntry).catch(console.error);
        }
    }

    info(action, data) {
        this.log('INFO', action, data);
    }

    error(action, data) {
        this.log('ERROR', action, data);
    }

    warn(action, data) {
        this.log('WARN', action, data);
    }

    getLogs() {
        return this.logs;
    }

    clearLogs() {
        this.logs = [];
        localStorage.removeItem('appLogs');
    }
}

// Initialize global logger
const logger = new Logger();

// Load existing logs from localStorage
const savedLogs = localStorage.getItem('appLogs');
if (savedLogs) {
    logger.logs = JSON.parse(savedLogs);
}

window.logger = logger;