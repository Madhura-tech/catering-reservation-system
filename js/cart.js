// Cart Module
let cart = [];
let cartReady = false;

// Initialize cart immediately if demo system is ready
if (window.db) {
    cartReady = true;
}

// Wait for Firebase to be ready
window.addEventListener('firebaseReady', () => {
    cartReady = true;
});

// Add product to cart
function addToCart(productId) {
    // Check if user is logged in
    if (!currentUser) {
        alert('Please login to add items to cart');
        showAuth();
        return;
    }
    
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartUI();
    saveCartToStorage();
    
    logger.info('PRODUCT_ADDED_TO_CART', { 
        productId, 
        productName: product.name, 
        cartSize: cart.length 
    });
}

// Remove from cart
function removeFromCart(productId) {
    const index = cart.findIndex(item => item.id === productId);
    if (index > -1) {
        const product = cart[index];
        cart.splice(index, 1);
        updateCartUI();
        saveCartToStorage();
        
        logger.info('PRODUCT_REMOVED_FROM_CART', { 
            productId, 
            productName: product.name 
        });
    }
}

// Update quantity
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartUI();
            saveCartToStorage();
            
            logger.info('CART_QUANTITY_UPDATED', { 
                productId, 
                newQuantity: item.quantity 
            });
        }
    }
}

// Update cart UI
function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Update cart items display
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="text-center">Your cart is empty</p>';
        cartTotal.textContent = '0';
        return;
    }
    
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.style.cssText = 'display: flex; align-items: center; justify-content: space-between; padding: 1rem; margin-bottom: 1rem; background: white; border-radius: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 5px;" onerror="this.src='https://via.placeholder.com/80x80?text=No+Image'">
            <div style="flex: 1; margin-left: 1rem;">
                <h4 style="margin: 0 0 0.5rem 0;">${item.name}</h4>
                <p style="margin: 0; color: #666;">₹${item.price} each</p>
            </div>
            <div style="display: flex; align-items: center; margin: 0 1rem;">
                <button onclick="updateQuantity('${item.id}', -1)" style="padding: 0.5rem; background: #f44336; color: white; border: none; border-radius: 3px; cursor: pointer;">-</button>
                <span style="margin: 0 1rem; font-weight: bold;">${item.quantity}</span>
                <button onclick="updateQuantity('${item.id}', 1)" style="padding: 0.5rem; background: #4caf50; color: white; border: none; border-radius: 3px; cursor: pointer;">+</button>
            </div>
            <div style="text-align: right;">
                <div style="font-weight: bold; margin-bottom: 0.5rem;">₹${itemTotal}</div>
                <button onclick="removeFromCart('${item.id}')" style="padding: 0.5rem 1rem; background: #ff9800; color: white; border: none; border-radius: 5px; cursor: pointer;">Remove</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
    });
    
    cartTotal.textContent = total;
}

// Save cart to localStorage
function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Load cart from localStorage
function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
        logger.info('CART_LOADED_FROM_STORAGE', { itemCount: cart.length });
    }
}

// Place order with professional checkout process
async function placeOrder() {
    if (!currentUser) {
        showCheckoutModal('Please log in to continue with your order.', 'login');
        return;
    }
    
    if (cart.length === 0) {
        showCheckoutModal('Your cart is empty. Please add items before checkout.', 'error');
        return;
    }
    
    showCheckoutModal();
}

// Show professional checkout modal
function showCheckoutModal(message = null, type = null) {
    if (message) {
        alert(message);
        if (type === 'login') showAuth();
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    const modal = document.createElement('div');
    modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 3000; display: flex; align-items: center; justify-content: center;';
    
    modal.innerHTML = `
        <div style="background: white; border-radius: 15px; padding: 2rem; max-width: 500px; width: 90%; box-shadow: 0 10px 30px rgba(0,0,0,0.3);">
            <div style="text-align: center; margin-bottom: 2rem;">
                <h2 style="margin: 0 0 0.5rem 0; color: #2c3e50;">🛒 Checkout</h2>
                <p style="margin: 0; color: #7f8c8d;">Review your order details</p>
            </div>
            
            <div style="background: #f8f9fa; padding: 1.5rem; border-radius: 10px; margin-bottom: 2rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
                    <span style="color: #2c3e50; font-weight: 600;">Items:</span>
                    <span style="color: #2c3e50;">${itemCount}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
                    <span style="color: #2c3e50; font-weight: 600;">Subtotal:</span>
                    <span style="color: #2c3e50;">₹${total}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
                    <span style="color: #2c3e50; font-weight: 600;">Delivery:</span>
                    <span style="color: #27ae60;">Free</span>
                </div>
                <hr style="border: none; border-top: 1px solid #dee2e6; margin: 1rem 0;">
                <div style="display: flex; justify-content: space-between; font-size: 1.2rem;">
                    <span style="color: #2c3e50; font-weight: bold;">Total:</span>
                    <span style="color: #d35400; font-weight: bold;">₹${total}</span>
                </div>
            </div>
            
            <div style="margin-bottom: 2rem;">
                <label style="display: block; margin-bottom: 0.5rem; color: #2c3e50; font-weight: 600;">Delivery Address:</label>
                <textarea id="deliveryAddress" placeholder="Enter your complete delivery address..." style="width: 100%; padding: 0.75rem; border: 2px solid #dee2e6; border-radius: 8px; font-family: inherit; resize: vertical; min-height: 80px;" required></textarea>
            </div>
            
            <div style="margin-bottom: 2rem;">
                <label style="display: block; margin-bottom: 0.5rem; color: #2c3e50; font-weight: 600;">Phone Number:</label>
                <input type="tel" id="orderPhone" value="${currentUser.phone || ''}" placeholder="Enter phone number" style="width: 100%; padding: 0.75rem; border: 2px solid #dee2e6; border-radius: 8px; font-family: inherit;" required>
            </div>
            
            <div style="margin-bottom: 2rem;">
                <label style="display: block; margin-bottom: 0.5rem; color: #2c3e50; font-weight: 600;">Payment Method:</label>
                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem;">
                    <label style="display: flex; align-items: center; padding: 0.75rem; border: 2px solid #dee2e6; border-radius: 8px; cursor: pointer; transition: all 0.3s;" onclick="this.style.borderColor='#d35400'; this.style.background='#fff5f0';">
                        <input type="radio" name="paymentMethod" value="cod" checked style="margin-right: 0.5rem;">
                        <div><strong>💵 COD</strong><br><small>Cash on Delivery</small></div>
                    </label>
                    <label style="display: flex; align-items: center; padding: 0.75rem; border: 2px solid #dee2e6; border-radius: 8px; cursor: pointer; transition: all 0.3s;" onclick="this.style.borderColor='#d35400'; this.style.background='#fff5f0';">
                        <input type="radio" name="paymentMethod" value="card" style="margin-right: 0.5rem;">
                        <div><strong>💳 Card</strong><br><small>Debit/Credit</small></div>
                    </label>
                    <label style="display: flex; align-items: center; padding: 0.75rem; border: 2px solid #dee2e6; border-radius: 8px; cursor: pointer; transition: all 0.3s;" onclick="this.style.borderColor='#d35400'; this.style.background='#fff5f0';">
                        <input type="radio" name="paymentMethod" value="upi" style="margin-right: 0.5rem;">
                        <div><strong>📱 UPI</strong><br><small>PhonePe/GPay</small></div>
                    </label>
                </div>
            </div>
            
            <div style="display: flex; gap: 1rem;">
                <button onclick="this.parentElement.parentElement.parentElement.remove()" style="flex: 1; padding: 0.75rem; background: #6c757d; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">Cancel</button>
                <button onclick="confirmOrder()" style="flex: 2; padding: 0.75rem; background: #d35400; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">Confirm Order</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Confirm and process order
async function confirmOrder() {
    const address = document.getElementById('deliveryAddress').value.trim();
    const phone = document.getElementById('orderPhone').value.trim();
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    
    if (!address) {
        alert('Please enter delivery address');
        return;
    }
    
    if (!phone) {
        alert('Please enter phone number');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const orderNumber = 'ORD' + Date.now();
    const orderData = {
        id: orderNumber,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        userName: currentUser.name,
        phone: phone,
        address: address,
        paymentMethod: paymentMethod,
        items: cart,
        total: total,
        status: 'confirmed',
        orderDate: new Date().toLocaleDateString(),
        createdAt: new Date()
    };
    
    try {
        if (cartReady && window.db) {
            await window.db.collection('orders').doc(orderNumber).set(orderData);
        }
        
        // Clear cart
        cart = [];
        updateCartUI();
        saveCartToStorage();
        
        // Remove modal
        document.querySelector('[style*="position: fixed"]').remove();
        
        // Show success
        showSuccessModal(orderData);
        
        logger.info('ORDER_CONFIRMED', { total, items: orderData.items.length, paymentMethod });
        
    } catch (error) {
        alert('Order failed: ' + error.message);
        logger.error('ORDER_FAILED', { error: error.message });
    }
}

// Show professional success modal
function showSuccessModal(orderData) {
    const modal = document.createElement('div');
    modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 3000; display: flex; align-items: center; justify-content: center;';
    
    modal.innerHTML = `
        <div style="background: white; border-radius: 15px; padding: 2rem; max-width: 400px; width: 90%; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.3);">
            <div style="font-size: 4rem; margin-bottom: 1rem;">✅</div>
            <h2 style="margin: 0 0 1rem 0; color: #27ae60;">Order Confirmed!</h2>
            <p style="margin: 0 0 1.5rem 0; color: #7f8c8d;">Thank you for your order. We'll prepare it with care.</p>
            
            <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; text-align: left;">
                <div style="margin-bottom: 0.5rem;"><strong>Total:</strong> ₹${orderData.total}</div>
                <div style="margin-bottom: 0.5rem;"><strong>Items:</strong> ${orderData.items.length}</div>
                <div style="margin-bottom: 0.5rem;"><strong>Payment:</strong> ${orderData.paymentMethod ? orderData.paymentMethod.toUpperCase() : 'COD'}</div>
                <div style="margin-bottom: 0.5rem;"><strong>Status:</strong> Confirmed</div>
                <div><strong>Delivery:</strong> 30-45 minutes</div>
            </div>
            
            <div style="display: flex; gap: 1rem;">
                <button onclick="this.parentElement.parentElement.parentElement.remove(); showSection('orders'); loadOrders();" style="flex: 1; padding: 0.75rem; background: #d35400; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">View Orders</button>
                <button onclick="this.parentElement.parentElement.parentElement.remove(); showSection('products');" style="flex: 1; padding: 0.75rem; background: #6c757d; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">Continue Shopping</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Initialize cart when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        loadCartFromStorage();
    });
} else {
    loadCartFromStorage();
}