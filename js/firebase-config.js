/**
 * Demo Mode Configuration - No Firebase Required
 * This system works entirely offline using localStorage
 */
const firebaseConfig = {
    demo: true // Force demo mode
};

/**
 * Demo Authentication and Database System
 */
class DemoSystem {
    constructor() {
        this.initAuth();
        this.initDB();
        this.isInitialized = true;
        console.log('✅ Demo system initialized');
        
        // Dispatch ready event immediately
        setTimeout(() => {
            window.dispatchEvent(new CustomEvent('firebaseReady'));
        }, 100);
    }

    initAuth() {
        this.auth = {
            currentUser: JSON.parse(localStorage.getItem('currentUser')) || null,
            
            createUserWithEmailAndPassword: (email, password) => {
                const users = JSON.parse(localStorage.getItem('demoUsers') || '{}');
                if (users[email]) {
                    return Promise.reject(new Error('User already exists'));
                }
                
                const user = { uid: `demo-${Date.now()}`, email };
                users[email] = { password, uid: user.uid };
                localStorage.setItem('demoUsers', JSON.stringify(users));
                
                this.currentUser = user;
                localStorage.setItem('currentUser', JSON.stringify(user));
                
                return Promise.resolve({ user });
            },
            
            signInWithEmailAndPassword: (email, password) => {
                const users = JSON.parse(localStorage.getItem('demoUsers') || '{}');
                const userData = users[email];
                
                if (!userData || userData.password !== password) {
                    return Promise.reject(new Error('Invalid email or password'));
                }
                
                const user = { uid: userData.uid, email };
                this.currentUser = user;
                localStorage.setItem('currentUser', JSON.stringify(user));
                
                return Promise.resolve({ user });
            },
            
            signOut: () => {
                this.currentUser = null;
                localStorage.removeItem('currentUser');
                return Promise.resolve();
            },
            
            onAuthStateChanged: (callback) => {
                setTimeout(() => callback(this.currentUser), 100);
                return () => {};
            }
        };
    }

    initDB() {
        this.db = {
            collection: (path) => ({
                doc: (id) => ({
                    set: (data) => {
                        const collection = JSON.parse(localStorage.getItem(`demo_${path}`) || '{}');
                        collection[id] = data;
                        localStorage.setItem(`demo_${path}`, JSON.stringify(collection));
                        return Promise.resolve();
                    },
                    get: () => {
                        const collection = JSON.parse(localStorage.getItem(`demo_${path}`) || '{}');
                        const data = collection[id];
                        return Promise.resolve({
                            exists: !!data,
                            data: () => data || {},
                            id
                        });
                    },
                    update: (data) => {
                        const collection = JSON.parse(localStorage.getItem(`demo_${path}`) || '{}');
                        collection[id] = { ...collection[id], ...data };
                        localStorage.setItem(`demo_${path}`, JSON.stringify(collection));
                        return Promise.resolve();
                    },
                    delete: () => {
                        const collection = JSON.parse(localStorage.getItem(`demo_${path}`) || '{}');
                        delete collection[id];
                        localStorage.setItem(`demo_${path}`, JSON.stringify(collection));
                        return Promise.resolve();
                    }
                }),
                add: (data) => {
                    const id = `demo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                    const collection = JSON.parse(localStorage.getItem(`demo_${path}`) || '{}');
                    collection[id] = data;
                    localStorage.setItem(`demo_${path}`, JSON.stringify(collection));
                    return Promise.resolve({ id });
                },
                where: () => ({
                    get: () => {
                        const collection = JSON.parse(localStorage.getItem(`demo_${path}`) || '{}');
                        const docs = Object.entries(collection).map(([id, data]) => ({
                            id,
                            data: () => data
                        }));
                        return Promise.resolve({ docs });
                    }
                }),
                get: () => {
                    const collection = JSON.parse(localStorage.getItem(`demo_${path}`) || '{}');
                    const docs = Object.entries(collection).map(([id, data]) => ({
                        id,
                        data: () => data
                    }));
                    return Promise.resolve({ docs });
                }
            })
        };
    }
}

// Initialize demo system
const demoSystem = new DemoSystem();
window.auth = demoSystem.auth;
window.db = demoSystem.db;

// Ensure ready event is fired after all scripts load
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        window.dispatchEvent(new CustomEvent('firebaseReady'));
    }, 50);
});