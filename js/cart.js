// Cart Module
let cart = [];

// Add product to cart
function addToCart(productId) {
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
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/80x80?text=No+Image'">
            <div>
                <h4>${item.name}</h4>
                <p>₹${item.price} each</p>
            </div>
            <div>
                <button class="btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                <span style="margin: 0 1rem;">${item.quantity}</span>
                <button class="btn" onclick="updateQuantity('${item.id}', 1)">+</button>
            </div>
            <div>
                <strong>₹${itemTotal}</strong>
                <button class="btn danger" onclick="removeFromCart('${item.id}')">Remove</button>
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

// Place order
async function placeOrder() {
    if (!currentUser) {
        alert('Please login to place an order');
        showAuth();
        return;
    }
    
    if (cart.length === 0) {
        alert('Your cart is empty');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    const orderData = {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        userName: currentUser.name,
        items: cart,
        total: total,
        status: 'pending',
        createdAt: new Date()
    };
    
    try {
        logger.info('PLACING_ORDER', { 
            itemCount: cart.length, 
            total: total 
        });
        
        await db.collection('orders').add(orderData);
        
        // Clear cart
        cart = [];
        updateCartUI();
        saveCartToStorage();
        
        alert('Order placed successfully!');
        showSection('orders');
        loadOrders();
        
        logger.info('ORDER_PLACED_SUCCESS', { 
            total: total,
            itemCount: orderData.items.length 
        });
        
    } catch (error) {
        logger.error('ORDER_PLACE_FAILED', { error: error.message });
        alert('Failed to place order: ' + error.message);
    }
}

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', () => {
    loadCartFromStorage();
});