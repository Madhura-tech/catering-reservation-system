// Firebase Configuration - Local Demo Setup
// For production, replace with your actual Firebase config
const firebaseConfig = {
    apiKey: "demo-api-key",
    authDomain: "demo-project.firebaseapp.com",
    projectId: "demo-project",
    storageBucket: "demo-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "demo-app-id"
};

// Initialize Firebase with error handling
try {
    firebase.initializeApp(firebaseConfig);
    
    // Initialize Firebase services
    window.auth = firebase.auth();
    window.db = firebase.firestore();
    
    console.log('Firebase initialized successfully');
} catch (error) {
    console.error('Firebase initialization failed:', error);
    
    // Fallback for demo mode without Firebase
    window.auth = {
        createUserWithEmailAndPassword: () => Promise.resolve({ user: { uid: 'demo-uid' } }),
        signInWithEmailAndPassword: () => Promise.resolve({ user: { uid: 'demo-uid' } }),
        signOut: () => Promise.resolve(),
        onAuthStateChanged: () => {}
    };
    
    window.db = {
        collection: () => ({
            doc: () => ({
                set: () => Promise.resolve(),
                get: () => Promise.resolve({ exists: true, data: () => ({ name: 'Demo User', role: 'user' }) }),
                update: () => Promise.resolve()
            }),
            add: () => Promise.resolve({ id: 'demo-id' }),
            where: () => ({
                get: () => Promise.resolve({ docs: [] })
            })
        })
    };
}