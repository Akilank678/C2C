// Cart Management

// Update cart display
function updateCartDisplay() {
    const cart = DataManager.getCart();
    const cartItems = document.getElementById('cartItems');
    const subtotal = DataManager.getCartTotal();
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart"><i class="fas fa-shopping-cart"></i><p>Your cart is empty</p></div>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-image" style="background-image: url('${item.image}')"></div>
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item-actions">
                    <button onclick="updateQuantity('${item.id}', ${item.quantity - 1})" ${item.quantity <= 1 ? 'disabled' : ''}>
                        <i class="fas fa-minus"></i>
                    </button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity('${item.id}', ${item.quantity + 1})">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="delete" onclick="removeFromCart('${item.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    document.getElementById('cartSubtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('cartTotal').textContent = `$${subtotal.toFixed(2)}`;
}

// Update cart count
function updateCartCount() {
    const count = DataManager.getCartCount();
    document.getElementById('cartCount').textContent = count;
}

// Update quantity
function updateQuantity(foodId, newQuantity) {
    DataManager.updateCartItemQuantity(foodId, newQuantity);
    updateCartDisplay();
    updateCartCount();
}

// Remove from cart
function removeFromCart(foodId) {
    DataManager.removeFromCart(foodId);
    updateCartDisplay();
    updateCartCount();
    showNotification('Item removed from cart', 'info');
}

// Clear cart
function clearCart() {
    if (confirm('Are you sure you want to clear your cart?')) {
        DataManager.clearCart();
        updateCartDisplay();
        updateCartCount();
        showNotification('Cart cleared', 'info');
    }
}

// Show payment modal
function showPaymentModal() {
    const cart = DataManager.getCart();
    
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    toggleCart();
    document.getElementById('paymentModal').style.display = 'block';
}