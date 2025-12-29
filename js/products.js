// Products Module
let products = [];
let productsReady = false;

// Wait for Firebase to be ready
window.addEventListener('firebaseReady', () => {
    productsReady = true;
    loadProducts();
});

// Load products from Firebase
async function loadProducts() {
    if (!productsReady || !window.db) {
        // Load demo products if Firebase not available
        loadDemoProducts();
        return;
    }
    
    try {
        logger.info('LOADING_PRODUCTS');
        
        const snapshot = await window.db.collection('products').get();
        products = [];
        
        snapshot.forEach(doc => {
            products.push({ id: doc.id, ...doc.data() });
        });
        
        // If no products, load demo products
        if (products.length === 0) {
            await loadDemoProducts();
        } else {
            displayProducts();
        }
        
        logger.info('PRODUCTS_LOADED', { count: products.length });
        
    } catch (error) {
        logger.error('PRODUCTS_LOAD_FAILED', { error: error.message });
        loadDemoProducts();
    }
}

// Load demo products
async function loadDemoProducts() {
    const demoProducts = [
        {
            id: 'demo1',
            name: 'Butter Chicken',
            description: 'Creamy tomato-based curry with tender chicken pieces',
            price: 299,
            image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=300&h=200&fit=crop',
            category: 'main-course'
        },
        {
            id: 'demo2',
            name: 'Chicken Biryani',
            description: 'Aromatic basmati rice with spiced chicken and herbs',
            price: 349,
            image: 'https://images.unsplash.com/photo-1563379091339-03246963d51a?w=300&h=200&fit=crop',
            category: 'main-course'
        },
        {
            id: 'demo3',
            name: 'Paneer Tikka',
            description: 'Grilled cottage cheese with Indian spices',
            price: 249,
            image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=300&h=200&fit=crop',
            category: 'appetizers'
        },
        {
            id: 'demo4',
            name: 'Gulab Jamun',
            description: 'Sweet milk dumplings in sugar syrup',
            price: 99,
            image: 'https://images.unsplash.com/photo-1571167530149-c72f4b1d2f56?w=300&h=200&fit=crop',
            category: 'desserts'
        },
        {
            id: 'demo5',
            name: 'Dal Tadka',
            description: 'Yellow lentils tempered with spices',
            price: 179,
            image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=300&h=200&fit=crop',
            category: 'main-course'
        },
        {
            id: 'demo6',
            name: 'Naan Bread',
            description: 'Fresh baked Indian flatbread',
            price: 49,
            image: 'https://images.unsplash.com/photo-1513639776629-7b61b0ac49cb?w=300&h=200&fit=crop',
            category: 'appetizers'
        }
    ];
    
    // Save demo products to database if available
    if (productsReady && window.db) {
        for (const product of demoProducts) {
            try {
                await window.db.collection('products').doc(product.id).set(product);
            } catch (error) {
                console.warn('Could not save demo product:', error);
            }
        }
    }
    
    products = demoProducts;
    displayProducts();
}

// Display products in grid
function displayProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.style.cssText = 'background: white; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden; transition: transform 0.3s ease;';
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 200px; object-fit: cover;" onerror="this.src='https://via.placeholder.com/300x200/FF6B35/FFFFFF?text=${encodeURIComponent(product.name)}'">
            <div style="padding: 1.5rem;">
                <h3 style="margin: 0 0 0.5rem 0; color: #333;">${product.name}</h3>
                <p style="margin: 0 0 1rem 0; color: #666; font-size: 0.9rem;">${product.description}</p>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <span style="font-size: 1.2rem; font-weight: bold; color: #27ae60;">₹${product.price}</span>
                    <span style="background: #f39c12; color: white; padding: 0.25rem 0.75rem; border-radius: 15px; font-size: 0.8rem; text-transform: uppercase;">${product.category}</span>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                    <button onclick="addToCart('${product.id}')" style="flex: 1; padding: 0.75rem; background: #d35400; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: 600;">Add to Cart</button>
                    ${currentUser && currentUser.role === 'admin' ? 
                        `<button onclick="deleteProduct('${product.id}')" style="padding: 0.75rem; background: #e74c3c; color: white; border: none; border-radius: 5px; cursor: pointer;">Delete</button>` : ''}
                </div>
            </div>
        `;
        grid.appendChild(productCard);
    });
}

// Show add product modal
function showAddProduct() {
    if (!currentUser || currentUser.role !== 'admin') {
        alert('Admin access required');
        return;
    }
    document.getElementById('productModal').style.display = 'block';
    logger.info('ADD_PRODUCT_MODAL_OPENED');
}

// Close product modal
function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
    document.getElementById('productForm').reset();
    logger.info('ADD_PRODUCT_MODAL_CLOSED');
}

// Handle add product form
document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!currentUser || currentUser.role !== 'admin') {
        alert('Admin access required');
        return;
    }
    
    if (!productsReady || !window.db) {
        alert('Database not available');
        return;
    }
    
    const productData = {
        name: document.getElementById('productName').value,
        description: document.getElementById('productDescription').value,
        price: parseFloat(document.getElementById('productPrice').value),
        image: document.getElementById('productImage').value,
        category: document.getElementById('productCategory').value,
        createdAt: new Date(),
        createdBy: currentUser.uid
    };
    
    try {
        logger.info('ADDING_PRODUCT', productData);
        
        await window.db.collection('products').add(productData);
        closeProductModal();
        loadProducts();
        
        logger.info('PRODUCT_ADDED_SUCCESS', { name: productData.name });
        
    } catch (error) {
        logger.error('PRODUCT_ADD_FAILED', { error: error.message });
        alert('Failed to add product: ' + error.message);
    }
});

// Delete product (admin only)
async function deleteProduct(productId) {
    if (!currentUser || currentUser.role !== 'admin') {
        alert('Admin access required');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }
    
    try {
        logger.info('DELETING_PRODUCT', { productId });
        
        if (productsReady && window.db) {
            await window.db.collection('products').doc(productId).delete();
        }
        
        // Remove from local array
        products = products.filter(p => p.id !== productId);
        displayProducts();
        
        logger.info('PRODUCT_DELETED_SUCCESS', { productId });
        
    } catch (error) {
        logger.error('PRODUCT_DELETE_FAILED', { productId, error: error.message });
        alert('Failed to delete product: ' + error.message);
    }
}

// Initialize products when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (productsReady) {
            loadProducts();
        }
    });
} else {
    if (productsReady) {
        loadProducts();
    }
}