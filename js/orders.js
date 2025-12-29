// Orders Module
let ordersReady = false;

// Wait for Firebase to be ready
window.addEventListener('firebaseReady', () => {
    ordersReady = true;
});

// Load orders for current user
function loadOrders() {
    if (!currentUser) return;
    
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;
    
    // Get orders from localStorage
    const ordersData = JSON.parse(localStorage.getItem('demo_orders') || '{}');
    let orders = Object.values(ordersData);
    
    // Filter for regular users
    if (currentUser.role !== 'admin') {
        orders = orders.filter(order => order.userId === currentUser.uid);
    }
    
    displayOrders(orders);
}

// Display orders
function displayOrders(orders) {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;
    
    if (orders.length === 0) {
        ordersList.innerHTML = '<div style="text-align: center; padding: 2rem;">No orders found</div>';
        return;
    }
    
    ordersList.innerHTML = orders.map(order => {
        const orderId = order.id || 'ORD' + Date.now();
        
        return `
            <div style="background: white; padding: 1.5rem; margin-bottom: 1rem; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
                    <h3>Order ${orderId}</h3>
                    <span style="padding: 0.5rem 1rem; background: ${order.status === 'delivered' ? '#27ae60' : order.status === 'confirmed' ? '#3498db' : '#f39c12'}; color: white; border-radius: 20px;">${order.status || 'pending'}</span>
                </div>
                <p><strong>Customer:</strong> ${order.userName || 'N/A'} (${order.userEmail || 'N/A'})</p>
                <p><strong>Phone:</strong> ${order.phone || 'N/A'}</p>
                <p><strong>Payment:</strong> ${order.paymentMethod || 'COD'}</p>
                <p><strong>Total:</strong> ₹${order.total || 0}</p>
                <p><strong>Items:</strong> ${order.items ? order.items.length : 0}</p>
                ${currentUser && currentUser.role === 'admin' ? `
                    <div style="margin-top: 1rem;">
                        <button onclick="updateOrderStatus('${orderId}', 'confirmed')" style="padding: 0.5rem 1rem; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer; margin-right: 0.5rem;">Confirm</button>
                        <button onclick="updateOrderStatus('${orderId}', 'delivered')" style="padding: 0.5rem 1rem; background: #27ae60; color: white; border: none; border-radius: 5px; cursor: pointer;">Mark Delivered</button>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// Update order status (admin only)
async function updateOrderStatus(orderId, newStatus) {
    if (!currentUser || currentUser.role !== 'admin') {
        alert('Admin access required');
        return;
    }
    
    try {
        // Update in localStorage
        const ordersData = JSON.parse(localStorage.getItem('demo_orders') || '{}');
        if (ordersData[orderId]) {
            ordersData[orderId].status = newStatus;
            ordersData[orderId].updatedAt = new Date();
            localStorage.setItem('demo_orders', JSON.stringify(ordersData));
        }
        
        // Update in database if available
        if (window.db) {
            await window.db.collection('orders').doc(orderId).update({
                status: newStatus,
                updatedAt: new Date(),
                updatedBy: currentUser.uid
            });
        }
        
        alert(`Order ${orderId} marked as ${newStatus}`);
        loadOrders();
        
        logger.info('ORDER_STATUS_UPDATED', { orderId, newStatus });
        
    } catch (error) {
        logger.error('ORDER_STATUS_UPDATE_FAILED', { orderId, error: error.message });
        alert('Failed to update order status: ' + error.message);
    }
}

// Update profile display
function updateProfile() {
    if (!currentUser) return;
    
    const profileInfo = document.getElementById('profileInfo');
    profileInfo.innerHTML = `
        <div class="profile-card" style="background: white; padding: 2rem; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h3>Profile Information</h3>
            <p><strong>Name:</strong> ${currentUser.name}</p>
            <p><strong>Email:</strong> ${currentUser.email}</p>
            <p><strong>Phone:</strong> ${currentUser.phone}</p>
            <p><strong>Role:</strong> ${currentUser.role}</p>
            
            ${currentUser.role === 'admin' ? `
                <div style="margin-top: 2rem;">
                    <h4>Admin Dashboard</h4>
                    <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 2rem;">
                        <button onclick="viewAllLogs()" style="padding: 0.75rem 1.5rem; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer;">View System Logs</button>
                        <button onclick="exportOrders()" style="padding: 0.75rem 1.5rem; background: #27ae60; color: white; border: none; border-radius: 5px; cursor: pointer;">Export Orders</button>
                        <button onclick="showSection('orders'); loadOrders();" style="padding: 0.75rem 1.5rem; background: #e67e22; color: white; border: none; border-radius: 5px; cursor: pointer;">Manage All Orders</button>
                        <button onclick="showSection('dashboard'); loadDashboard();" style="padding: 0.75rem 1.5rem; background: #9b59b6; color: white; border: none; border-radius: 5px; cursor: pointer;">View Dashboard</button>
                    </div>
                </div>
            ` : ''}
        </div>
    `;
    
    logger.info('PROFILE_UPDATED');
}

// Load dashboard for admin
function loadDashboard() {
    if (!currentUser || currentUser.role !== 'admin') return;
    
    const dashboardContent = document.getElementById('dashboardContent');
    if (!dashboardContent) return;
    
    // Get data from localStorage
    const ordersData = JSON.parse(localStorage.getItem('demo_orders') || '{}');
    const orders = Object.values(ordersData);
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    
    dashboardContent.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
            <div style="background: #3498db; color: white; padding: 2rem; border-radius: 10px; text-align: center;">
                <h3>${totalOrders}</h3>
                <p>Total Orders</p>
            </div>
            <div style="background: #27ae60; color: white; padding: 2rem; border-radius: 10px; text-align: center;">
                <h3>₹${totalRevenue}</h3>
                <p>Revenue</p>
            </div>
        </div>
        <div style="background: white; padding: 2rem; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <h3>Quick Actions</h3>
            <button onclick="showAllOrders()" style="padding: 1rem; background: #3498db; color: white; border: none; border-radius: 5px; margin: 0.5rem; cursor: pointer;">View All Orders</button>
            <button onclick="exportOrdersData()" style="padding: 1rem; background: #27ae60; color: white; border: none; border-radius: 5px; margin: 0.5rem; cursor: pointer;">Export Orders</button>
        </div>
    `;
}

// Show all orders for admin
function showAllOrders() {
    showSection('orders');
    loadOrders();
}

// Export orders data
function exportOrdersData() {
    const ordersData = JSON.parse(localStorage.getItem('demo_orders') || '{}');
    const orders = Object.values(ordersData);
    
    if (orders.length === 0) {
        alert('No orders to export');
        return;
    }
    
    const csv = convertToCSV(orders);
    downloadCSV(csv, 'orders.csv');
}

// View system logs
function viewSystemLogs() {
    const logs = logger.getLogs();
    alert(`System has ${logs.length} log entries. Check browser console for details.`);
    console.log('System Logs:', logs);
}

// Admin function to view logs
function viewAllLogs() {
    if (!currentUser || currentUser.role !== 'admin') return;
    
    const logs = logger.getLogs();
    const logWindow = window.open('', '_blank');
    logWindow.document.write(`
        <html>
            <head><title>System Logs</title></head>
            <body>
                <h1>System Logs</h1>
                <pre>${JSON.stringify(logs, null, 2)}</pre>
            </body>
        </html>
    `);
    
    logger.info('ADMIN_VIEWED_LOGS');
}

// Admin function to export orders
async function exportOrders() {
    if (!currentUser || currentUser.role !== 'admin') return;
    
    if (!ordersReady || !window.db) {
        alert('Database not available');
        return;
    }
    
    try {
        const snapshot = await window.db.collection('orders').get();
        const orders = [];
        
        snapshot.forEach(doc => {
            orders.push({ id: doc.id, ...doc.data() });
        });
        
        const csv = convertToCSV(orders);
        downloadCSV(csv, 'orders.csv');
        
        logger.info('ADMIN_EXPORTED_ORDERS', { count: orders.length });
        
    } catch (error) {
        logger.error('ORDERS_EXPORT_FAILED', { error: error.message });
    }
}

// Helper function to convert to CSV
function convertToCSV(orders) {
    const headers = ['Order ID', 'Customer', 'Email', 'Total', 'Status', 'Date'];
    const rows = orders.map(order => [
        order.id,
        order.userName || 'N/A',
        order.userEmail || 'N/A',
        order.total || 0,
        order.status || 'pending',
        order.createdAt && order.createdAt.seconds 
            ? new Date(order.createdAt.seconds * 1000).toLocaleDateString()
            : new Date().toLocaleDateString()
    ]);
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
}

// Helper function to download CSV
function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
}