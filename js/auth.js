// Authentication Module
let currentUser = null;
let authReady = false;

// Initialize authentication immediately if demo system is ready
if (window.auth && window.db) {
    authReady = true;
    initializeAuth();
}

// Wait for Firebase to be ready
window.addEventListener('firebaseReady', () => {
    authReady = true;
    initializeAuth();
});

// Initialize authentication after Firebase is ready
function initializeAuth() {
    // Check authentication state on page load
    if (window.auth) {
        window.auth.onAuthStateChanged(async (user) => {
            if (user) {
                try {
                    const userDoc = await window.db.collection('users').doc(user.uid).get();
                    if (userDoc.exists) {
                        currentUser = { ...userDoc.data(), uid: user.uid };
                        updateUIForUser(currentUser);
                    }
                } catch (error) {
                    logger.error('AUTH_STATE_CHECK_FAILED', { error: error.message });
                }
            }
        });
    }
}

// Show authentication modal
function showAuth() {
    document.getElementById('authModal').style.display = 'block';
    logger.info('AUTH_MODAL_OPENED');
}

// Close authentication modal
function closeAuth() {
    document.getElementById('authModal').style.display = 'none';
    logger.info('AUTH_MODAL_CLOSED');
}

// Switch to login form
function showLogin() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    document.querySelectorAll('.tab-btn')[0].classList.add('active');
    document.querySelectorAll('.tab-btn')[1].classList.remove('active');
    logger.info('LOGIN_FORM_SHOWN');
}

// Switch to register form
function showRegister() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
    document.querySelectorAll('.tab-btn')[0].classList.remove('active');
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
    logger.info('REGISTER_FORM_SHOWN');
}

// Handle login form submission
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!authReady || !window.auth) {
        alert('Authentication system not ready. Please try again.');
        return;
    }
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const role = document.getElementById('loginRole').value;
    
    try {
        logger.info('LOGIN_ATTEMPT', { email, role });
        
        const userCredential = await window.auth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Get user data from Firestore
        const userDoc = await window.db.collection('users').doc(user.uid).get();
        let userData = userDoc.data();
        
        // If user doesn't exist in database, create default user data
        if (!userData) {
            userData = {
                name: email.split('@')[0],
                email: email,
                role: role,
                phone: '',
                createdAt: new Date()
            };
            await window.db.collection('users').doc(user.uid).set(userData);
        }
        
        if (userData.role === role) {
            currentUser = { ...userData, uid: user.uid };
            updateUIForUser(currentUser);
            closeAuth();
            logger.info('LOGIN_SUCCESS', { email, role });
            alert('Login successful!');
        } else {
            throw new Error('Invalid role selected');
        }
        
    } catch (error) {
        logger.error('LOGIN_FAILED', { email, error: error.message });
        alert('Login failed: ' + error.message);
    }
});

// Handle register form submission
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!authReady || !window.auth) {
        alert('Authentication system not ready. Please try again.');
        return;
    }
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const phone = document.getElementById('registerPhone').value;
    const role = document.getElementById('registerRole').value;
    
    try {
        logger.info('REGISTER_ATTEMPT', { email, role });
        
        const userCredential = await window.auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Save user data to Firestore
        const userData = {
            name,
            email,
            phone,
            role,
            createdAt: new Date()
        };
        
        await window.db.collection('users').doc(user.uid).set(userData);
        
        currentUser = { ...userData, uid: user.uid };
        updateUIForUser(currentUser);
        closeAuth();
        logger.info('REGISTER_SUCCESS', { email, role });
        alert('Registration successful!');
        
    } catch (error) {
        logger.error('REGISTER_FAILED', { email, error: error.message });
        alert('Registration failed: ' + error.message);
    }
});

// Update UI based on user role
function updateUIForUser(user) {
    document.getElementById('authBtn').style.display = 'none';
    document.getElementById('logoutBtn').style.display = 'block';
    document.getElementById('profileLink').style.display = 'block';
    
    if (user.role === 'admin') {
        document.getElementById('adminControls').style.display = 'block';
        document.getElementById('dashboardLink').style.display = 'block';
        document.getElementById('cartLink').style.display = 'none';
        setTimeout(() => loadDashboard(), 500);
    } else {
        document.getElementById('ordersLink').style.display = 'block';
        document.getElementById('cartLink').style.display = 'block';
        loadOrders();
    }
    
    updateProfile();
    logger.info('UI_UPDATED_FOR_USER', { role: user.role });
}

// Logout function
async function logout() {
    if (!authReady || !window.auth) {
        return;
    }
    
    try {
        await window.auth.signOut();
        currentUser = null;
        
        document.getElementById('authBtn').style.display = 'block';
        document.getElementById('logoutBtn').style.display = 'none';
        document.getElementById('profileLink').style.display = 'none';
        document.getElementById('ordersLink').style.display = 'none';
        document.getElementById('dashboardLink').style.display = 'none';
        document.getElementById('cartLink').style.display = 'block';
        document.getElementById('adminControls').style.display = 'none';
        
        showSection('home');
        logger.info('LOGOUT_SUCCESS');
        
    } catch (error) {
        logger.error('LOGOUT_FAILED', { error: error.message });
    }
}

