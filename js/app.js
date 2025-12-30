// Main Application Controller

// Show specific section
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    logger.info('SECTION_CHANGED', { sectionId });
}

// Handle navigation clicks
document.addEventListener('DOMContentLoaded', () => {
    // Add click handlers for navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                const sectionId = href.substring(1);
                showSection(sectionId);
                // Close mobile menu after clicking a link
                closeMobileMenu();
            }
        });
    });
    
    // Hamburger menu functionality
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
            closeMobileMenu();
        }
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        const authModal = document.getElementById('authModal');
        const productModal = document.getElementById('productModal');
        
        if (e.target === authModal) {
            closeAuth();
        }
        if (e.target === productModal) {
            closeProductModal();
        }
    });
    
    // Initialize default section
    showSection('home');
    
    logger.info('APPLICATION_INITIALIZED');
});

// Close mobile menu
function closeMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    hamburger.classList.remove('active');
    navMenu.classList.remove('active');
}

// Error handling for the entire application
window.addEventListener('error', (e) => {
    logger.error('GLOBAL_ERROR', {
        message: e.message,
        filename: e.filename,
        lineno: e.lineno,
        colno: e.colno
    });
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (e) => {
    logger.error('UNHANDLED_PROMISE_REJECTION', {
        reason: e.reason
    });
});

// Utility functions
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
}

function formatDate(date) {
    return new Intl.DateTimeFormat('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}

// Performance monitoring
const performanceObserver = new PerformanceObserver((list) => {
    list.getEntries().forEach((entry) => {
        if (entry.entryType === 'navigation') {
            logger.info('PAGE_LOAD_PERFORMANCE', {
                loadTime: entry.loadEventEnd - entry.loadEventStart,
                domContentLoaded: entry.domContentLoadedEventEnd - entry.domContentLoadedEventStart
            });
        }
    });
});

performanceObserver.observe({ entryTypes: ['navigation'] });

// Service worker registration for offline support
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                logger.info('SERVICE_WORKER_REGISTERED', {
                    scope: registration.scope
                });
            })
            .catch((error) => {
                logger.error('SERVICE_WORKER_REGISTRATION_FAILED', {
                    error: error.message
                });
            });
    });
}