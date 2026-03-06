// Main Application

// Global variables
let selectedCategoryId = null;
let selectedFood = null;

// Initialize on load
document.addEventListener('DOMContentLoaded', function() {
    loadCategories();
    updateCartCount();
});

// Load categories
function loadCategories() {
    const categories = DataManager.getCategories();
    const grid = document.getElementById('categoriesGrid');
    
    grid.innerHTML = categories.map(category => `
        <div class="category-card" onclick="showFoods('${category.id}')">
            <div class="category-image" style="background-image: url('${category.image}')"></div>
            <h3>${category.name}</h3>
        </div>
    `).join('');
}

// Show foods for selected category
function showFoods(categoryId) {
    selectedCategoryId = categoryId;
    const foods = DataManager.getFoodsByCategory(categoryId);
    const category = DataManager.getCategories().find(c => c.id === categoryId);
    
    document.getElementById('selectedCategoryTitle').textContent = category.name;
    document.getElementById('foodsGrid').innerHTML = foods.map(food => `
        <div class="food-card" onclick="showFoodModal('${food.id}')">
            <div class="food-image" style="background-image: url('${food.image}')"></div>
            <h4>${food.name}</h4>
        </div>
    `).join('');
    
    document.querySelector('.categories-section').style.display = 'none';
    document.getElementById('foodsSection').style.display = 'block';
}

// Show categories again
function showCategories() {
    document.querySelector('.categories-section').style.display = 'block';
    document.getElementById('foodsSection').style.display = 'none';
}

// Show food modal
function showFoodModal(foodId) {
    selectedFood = DataManager.getFoodById(foodId);
    
    const content = document.getElementById('foodModalContent');
    content.innerHTML = `
        <div class="food-modal-image" style="background-image: url('${selectedFood.image}')"></div>
        <div class="food-modal-info">
            <h2>${selectedFood.name}</h2>
            <div class="food-modal-price">$${selectedFood.price.toFixed(2)}</div>
            <p class="food-modal-description">${selectedFood.description}</p>
            <button class="add-to-cart-btn" onclick="addToCartAndClose()">
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        </div>
    `;
    
    document.getElementById('foodModal').style.display = 'block';
}

// Add to cart and close modal
function addToCartAndClose() {
    if (selectedFood) {
        DataManager.addToCart(selectedFood);
        updateCartDisplay();
        updateCartCount();
        closeModal('foodModal');
        showNotification('Item added to cart!', 'success');
    }
}

// Toggle cart
function toggleCart() {
    const cartPanel = document.getElementById('cartPanel');
    const overlay = document.getElementById('cartOverlay');
    
    cartPanel.classList.toggle('open');
    overlay.style.display = cartPanel.classList.contains('open') ? 'block' : 'none';
    
    if (cartPanel.classList.contains('open')) {
        updateCartDisplay();
    }
}

// Close modal
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Show notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 100);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}



// customer section

document.addEventListener('DOMContentLoaded', function() {
    // Your existing code...
    loadCategories();
    updateCartCount();
    
    // Add this line to initialize seats
    initSeats();
});