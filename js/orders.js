// Orders Module

// Load orders for current user
async function loadOrders() {
    if (!currentUser) return;
    
    try {
        logger.info('LOADING_ORDERS', { userId: currentUser.uid });
        
        let query;
        if (currentUser.role === 'admin') {
            // Admin can see all orders
            query = db.collection('orders').orderBy('createdAt', 'desc');
        } else {
            // Users see only their orders
            query = db.collection('orders')
                .where('userId', '==', currentUser.uid)
                .orderBy('createdAt', 'desc');
        }
        
        const snapshot = await query.get();
        const orders = [];
        
        snapshot.forEach(doc => {
            orders.push({ id: doc.id, ...doc.data() });
        });
        
        displayOrders(orders);
        logger.info('ORDERS_LOADED', { count: orders.length });
        
    } catch (error) {
        logger.error('ORDERS_LOAD_FAILED', { error: error.message });
    }
}

// Display orders
function displayOrders(orders) {
    const ordersList = document.getElementById('ordersList');
    ordersList.innerHTML = '';
    
    if (orders.length === 0) {
        ordersList.innerHTML = '<p class="text-center">No orders found</p>';
        return;
    }
    
    orders.forEach(order => {
        const orderCard = document.createElement('div');
        orderCard.className = 'order-card';
        
        const orderDate = new Date(order.createdAt.seconds * 1000).toLocaleDateString();
        
        orderCard.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <h3>Order #${order.id.substring(0, 8)}</h3>
                <span class="order-status status-${order.status}">${order.status.toUpperCase()}</span>
            </div>
            
            <div style="margin-bottom: 1rem;">
                <strong>Customer:</strong> ${order.userName} (${order.userEmail})<br>
                <strong>Date:</strong> ${orderDate}<br>
                <strong>Total:</strong> ₹${order.total}
            </div>
            
            <div style="margin-bottom: 1rem;">
                <strong>Items:</strong>
                <ul style="margin-left: 1rem;">
                    ${order.items.map(item => 
                        `<li>${item.name} x ${item.quantity} = ₹${item.price * item.quantity}</li>`
                    ).join('')}
                </ul>
            </div>
            
            ${currentUser.role === 'admin' ? `
                <div>
                    <button class="btn" onclick="updateOrderStatus('${order.id}', 'confirmed')">Confirm</button>
                    <button class="btn" onclick="updateOrderStatus('${order.id}', 'delivered')">Mark Delivered</button>
                </div>
            ` : ''}
        `;
        
        ordersList.appendChild(orderCard);
    });
}

// Update order status (admin only)
async function updateOrderStatus(orderId, newStatus) {
    if (!currentUser || currentUser.role !== 'admin') {
        alert('Admin access required');
        return;
    }
    
    try {
        logger.info('UPDATING_ORDER_STATUS', { 
            orderId, 
            newStatus 
        });
        
        await db.collection('orders').doc(orderId).update({
            status: newStatus,
            updatedAt: new Date(),
            updatedBy: currentUser.uid
        });
        
        loadOrders();
        
        logger.info('ORDER_STATUS_UPDATED', { 
            orderId, 
            newStatus 
        });
        
    } catch (error) {
        logger.error('ORDER_STATUS_UPDATE_FAILED', { 
            orderId, 
            error: error.message 
        });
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
                    <h4>Admin Actions</h4>
                    <button class="btn" onclick="viewAllLogs()">View System Logs</button>
                    <button class="btn" onclick="exportOrders()">Export Orders</button>
                </div>
            ` : ''}
        </div>
    `;
    
    logger.info('PROFILE_UPDATED');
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
    
    try {
        const snapshot = await db.collection('orders').get();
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
        order.userName,
        order.userEmail,
        order.total,
        order.status,
        new Date(order.createdAt.seconds * 1000).toLocaleDateString()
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