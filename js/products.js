// Products Module
let products = [];

// Load products from Firebase
async function loadProducts() {
    try {
        logger.info('LOADING_PRODUCTS');
        
        const snapshot = await db.collection('products').get();
        products = [];
        
        snapshot.forEach(doc => {
            products.push({ id: doc.id, ...doc.data() });
        });
        
        displayProducts();
        logger.info('PRODUCTS_LOADED', { count: products.length });
        
    } catch (error) {
        logger.error('PRODUCTS_LOAD_FAILED', { error: error.message });
    }
}

// Display products in grid
function displayProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-price">₹${product.price}</div>
                <button class="btn" onclick="addToCart('${product.id}')">Add to Cart</button>
                ${currentUser && currentUser.role === 'admin' ? 
                    `<button class="btn danger" onclick="deleteProduct('${product.id}')">Delete</button>` : ''}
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
        
        await db.collection('products').add(productData);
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
        
        await db.collection('products').doc(productId).delete();
        loadProducts();
        
        logger.info('PRODUCT_DELETED_SUCCESS', { productId });
        
    } catch (error) {
        logger.error('PRODUCT_DELETE_FAILED', { productId, error: error.message });
        alert('Failed to delete product: ' + error.message);
    }
}

// Initialize products on page load
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
});