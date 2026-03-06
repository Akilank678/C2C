// Admin Authentication

// Handle login
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username === 'admin' && password === '12345') {
        document.getElementById('loginPage').style.display = 'none';
        document.getElementById('adminDashboard').style.display = 'block';
        loadAdminDashboard();
        showNotification('Login successful!', 'success');
    } else {
        alert('Invalid username or password!');
    }
}

// Logout
function logout() {
    document.getElementById('loginPage').style.display = 'flex';
    document.getElementById('adminDashboard').style.display = 'none';
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
}

// Show section
function showSection(section) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    event.currentTarget.classList.add('active');
    
    document.querySelectorAll('.admin-section').forEach(s => {
        s.classList.remove('active');
    });
    document.getElementById(section + 'Section').classList.add('active');
    
    if (section === 'dashboard') {
        loadDashboardData();
    } else if (section === 'categories') {
        loadCategoriesAdmin();
    } else if (section === 'foods') {
        loadFoodsAdmin();
    } else if (section === 'orders') {
        loadOrdersAdmin();
    } else if (section === 'reports') {
        initReports();
    }
}

// Load admin dashboard
function loadAdminDashboard() {
    loadDashboardData();
    loadCategoriesAdmin();
    loadFoodsAdmin();
    loadOrdersAdmin();
    updateDateTime();
    setInterval(updateDateTime, 1000);
}

// Update date time
function updateDateTime() {
    const now = new Date();
    document.getElementById('currentDateTime').textContent = now.toLocaleString();
}

// Load dashboard data
function loadDashboardData() {
    const daily = DataManager.getDailyTotals();
    const monthly = DataManager.getMonthlyTotals();
    const totalOrders = DataManager.getTotalOrders();
    const avgOrder = totalOrders > 0 ? (monthly.total / totalOrders) : 0;
    
    document.getElementById('dailyTotal').textContent = `$${daily.total.toFixed(2)}`;
    document.getElementById('dailyGpay').textContent = daily.gpay.toFixed(2);
    document.getElementById('dailyCash').textContent = daily.cash.toFixed(2);
    
    document.getElementById('monthlyTotal').textContent = `$${monthly.total.toFixed(2)}`;
    document.getElementById('monthlyGpay').textContent = monthly.gpay.toFixed(2);
    document.getElementById('monthlyCash').textContent = monthly.cash.toFixed(2);
    
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('avgOrder').textContent = `$${avgOrder.toFixed(2)}`;
    
    // Load recent orders
    const recentOrders = DataManager.getOrders().slice(-5).reverse();
    const tbody = document.querySelector('#recentOrdersTable tbody');
    tbody.innerHTML = recentOrders.map(order => `
        <tr>
            <td>${order.id}</td>
            <td>${new Date(order.date).toLocaleString()}</td>
            <td>${order.items.length} items</td>
            <td>$${order.total.toFixed(2)}</td>
            <td><span class="badge ${order.paymentType.toLowerCase()}">${order.paymentType}</span></td>
        </tr>
    `).join('');
}




// Reports Management

// Initialize reports
function initReports() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    
    document.getElementById('reportStartDate').value = firstDay.toISOString().split('T')[0];
    document.getElementById('reportEndDate').value = today.toISOString().split('T')[0];
    
    generateCustomReport();
}

// Generate custom report
function generateCustomReport() {
    const startDate = new Date(document.getElementById('reportStartDate').value);
    const endDate = new Date(document.getElementById('reportEndDate').value);
    endDate.setHours(23, 59, 59);
    
    const orders = DataManager.getOrdersByDateRange(startDate, endDate);
    displayCustomReport(orders, startDate, endDate);
}

// Display custom report
function displayCustomReport(orders, startDate, endDate) {
    const container = document.getElementById('reportResults');
    
    if (orders.length === 0) {
        container.innerHTML = '<p class="no-data">No orders found for the selected date range</p>';
        return;
    }
    
    // Calculate totals
    const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
    const gpayTotal = orders.reduce((sum, order) => sum + (order.gpayAmount || 0), 0);
    const cashTotal = orders.reduce((sum, order) => sum + (order.cashAmount || 0), 0);
    const totalOrders = orders.length;
    const avgOrder = totalSales / totalOrders;
    
    // Group by date
    const salesByDate = {};
    orders.forEach(order => {
        const date = new Date(order.date).toLocaleDateString();
        if (!salesByDate[date]) {
            salesByDate[date] = {
                count: 0,
                total: 0,
                gpay: 0,
                cash: 0
            };
        }
        salesByDate[date].count++;
        salesByDate[date].total += order.total;
        salesByDate[date].gpay += order.gpayAmount || 0;
        salesByDate[date].cash += order.cashAmount || 0;
    });
    
    let html = `
        <div class="report-summary">
            <div class="report-summary-item">
                <span class="label">Total Sales</span>
                <span class="value">$${totalSales.toFixed(2)}</span>
            </div>
            <div class="report-summary-item">
                <span class="label">GPay Total</span>
                <span class="value gpay">$${gpayTotal.toFixed(2)}</span>
            </div>
            <div class="report-summary-item">
                <span class="label">Cash Total</span>
                <span class="value cash">$${cashTotal.toFixed(2)}</span>
            </div>
            <div class="report-summary-item">
                <span class="label">Total Orders</span>
                <span class="value">${totalOrders}</span>
            </div>
            <div class="report-summary-item">
                <span class="label">Average Order</span>
                <span class="value">$${avgOrder.toFixed(2)}</span>
            </div>
        </div>
        
        <h3>Sales by Date</h3>
        <table class="report-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Orders</th>
                    <th>GPay</th>
                    <th>Cash</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    Object.keys(salesByDate).sort((a, b) => new Date(b) - new Date(a)).forEach(date => {
        const data = salesByDate[date];
        html += `
            <tr>
                <td>${date}</td>
                <td>${data.count}</td>
                <td>$${data.gpay.toFixed(2)}</td>
                <td>$${data.cash.toFixed(2)}</td>
                <td><strong>$${data.total.toFixed(2)}</strong></td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Download PDF report
function downloadPDFReport(type) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    let title, orders, startDate, endDate;
    const today = new Date();
    
    if (type === 'daily') {
        startDate = new Date(today.setHours(0, 0, 0, 0));
        endDate = new Date(today.setHours(23, 59, 59, 0));
        orders = DataManager.getOrdersByDateRange(startDate, endDate);
        title = `Daily Sales Report - ${today.toLocaleDateString()}`;
    } else if (type === 'monthly') {
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);
        orders = DataManager.getOrdersByDateRange(startDate, endDate);
        title = `Monthly Sales Report - ${today.toLocaleString('default', { month: 'long' })} ${today.getFullYear()}`;
    }
    
    generatePDFReport(doc, title, orders, startDate, endDate);
}

// Download custom PDF
function downloadCustomPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    const startDate = new Date(document.getElementById('reportStartDate').value);
    const endDate = new Date(document.getElementById('reportEndDate').value);
    endDate.setHours(23, 59, 59);
    
    const orders = DataManager.getOrdersByDateRange(startDate, endDate);
    const title = `Sales Report ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`;
    
    generatePDFReport(doc, title, orders, startDate, endDate);
}

// Generate PDF report
function generatePDFReport(doc, title, orders, startDate, endDate) {
    // Add title
    doc.setFontSize(20);
    doc.setTextColor(230, 57, 70);
    doc.text('Golden Crispy Chicken', 105, 15, { align: 'center' });
    
    doc.setFontSize(16);
    doc.setTextColor(100, 100, 100);
    doc.text(title, 105, 25, { align: 'center' });
    
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 105, 32, { align: 'center' });
    
    if (orders.length > 0) {
        // Calculate totals
        const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
        const gpayTotal = orders.reduce((sum, order) => sum + (order.gpayAmount || 0), 0);
        const cashTotal = orders.reduce((sum, order) => sum + (order.cashAmount || 0), 0);
        
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(`Period: ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`, 14, 45);
        doc.text(`Total Orders: ${orders.length}`, 14, 52);
        doc.text(`Total Sales: $${totalSales.toFixed(2)}`, 14, 59);
        doc.text(`GPay: $${gpayTotal.toFixed(2)}`, 14, 66);
        doc.text(`Cash: $${cashTotal.toFixed(2)}`, 14, 73);
        
        // Create orders table
        const tableColumn = ["Order ID", "Date", "Payment", "GPay", "Cash", "Total"];
        const tableRows = [];
        
        orders.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(order => {
            const date = new Date(order.date).toLocaleString();
            const orderData = [
                order.id,
                date,
                order.paymentType,
                order.gpayAmount ? `$${order.gpayAmount.toFixed(2)}` : '-',
                order.cashAmount ? `$${order.cashAmount.toFixed(2)}` : '-',
                `$${order.total.toFixed(2)}`
            ];
            tableRows.push(orderData);
        });
        
        doc.autoTable({
            startY: 80,
            head: [tableColumn],
            body: tableRows,
            theme: 'striped',
            headStyles: { fillColor: [230, 57, 70] },
            styles: { fontSize: 8 },
            columnStyles: {
                0: { cellWidth: 25 },
                1: { cellWidth: 35 },
                2: { cellWidth: 15 },
                3: { cellWidth: 20, halign: 'right' },
                4: { cellWidth: 20, halign: 'right' },
                5: { cellWidth: 20, halign: 'right' }
            }
        });
    } else {
        doc.setFontSize(12);
        doc.text('No orders found for this period', 105, 50, { align: 'center' });
    }
    
    doc.save(`${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`);
}



// Admin Management

// Load categories in admin
function loadCategoriesAdmin() {
    const categories = DataManager.getCategories();
    const grid = document.getElementById('categoriesGridAdmin');
    
    grid.innerHTML = categories.map(category => `
        <div class="category-admin-card">
            <div class="category-admin-image" style="background-image: url('${category.image}')"></div>
            <div class="category-admin-content">
                <h3>${category.name}</h3>
                <p>${category.description || ''}</p>
                <div class="category-admin-actions">
                    <button class="edit-btn" onclick="editCategory('${category.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="delete-btn" onclick="deleteCategory('${category.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Load foods in admin
function loadFoodsAdmin() {
    const foods = DataManager.getFoods();
    const categories = DataManager.getCategories();
    const grid = document.getElementById('foodsGridAdmin');
    
    // Load category filter
    const filterSelect = document.getElementById('filterCategory');
    filterSelect.innerHTML = '<option value="">All Categories</option>' + 
        categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    
    displayFoodsGrid(foods);
}

// Display foods grid
function displayFoodsGrid(foods) {
    const categories = DataManager.getCategories();
    const grid = document.getElementById('foodsGridAdmin');
    
    grid.innerHTML = foods.map(food => {
        const category = categories.find(c => c.id === food.category);
        return `
            <div class="food-admin-card">
                <div class="food-admin-image" style="background-image: url('${food.image}')"></div>
                <div class="food-admin-content">
                    <h4>${food.name}</h4>
                    <div class="food-admin-category">${category ? category.name : 'Unknown'}</div>
                    <div class="food-admin-price">$${food.price.toFixed(2)}</div>
                    <div class="food-admin-actions">
                        <button class="edit-btn" onclick="editFood('${food.id}')">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="delete-btn" onclick="deleteFood('${food.id}')">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Filter foods
function filterFoods() {
    const categoryId = document.getElementById('filterCategory').value;
    const searchTerm = document.getElementById('searchFood').value.toLowerCase();
    
    let foods = DataManager.getFoods();
    
    if (categoryId) {
        foods = foods.filter(f => f.category === categoryId);
    }
    
    if (searchTerm) {
        foods = foods.filter(f => f.name.toLowerCase().includes(searchTerm));
    }
    
    displayFoodsGrid(foods);
}

// Load orders in admin
function loadOrdersAdmin() {
    const orders = DataManager.getOrders().reverse();
    const container = document.getElementById('ordersTableContainer');
    
    if (orders.length === 0) {
        container.innerHTML = '<p class="no-data">No orders found</p>';
        return;
    }
    
    let html = `
        <table class="orders-table">
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Date & Time</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    orders.forEach(order => {
        const date = new Date(order.date);
        const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
        
        html += `
            <tr>
                <td>${order.id}</td>
                <td>${date.toLocaleDateString()} ${date.toLocaleTimeString()}</td>
                <td>${itemCount} items</td>
                <td>$${order.total.toFixed(2)}</td>
                <td><span class="badge ${order.paymentMethod.toLowerCase()}">${order.paymentMethod}</span></td>
                <td><span class="badge completed">${order.status}</span></td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Show add category modal
function showAddCategoryModal() {
    document.getElementById('categoryModalTitle').textContent = 'Add Category';
    document.getElementById('categoryId').value = '';
    document.getElementById('categoryName').value = '';
    document.getElementById('categoryDescription').value = '';
    document.getElementById('categoryImage').value = '';
    document.getElementById('categoryModal').style.display = 'block';
}

// Edit category
function editCategory(id) {
    const categories = DataManager.getCategories();
    const category = categories.find(c => c.id === id);
    
    if (category) {
        document.getElementById('categoryModalTitle').textContent = 'Edit Category';
        document.getElementById('categoryId').value = category.id;
        document.getElementById('categoryName').value = category.name;
        document.getElementById('categoryDescription').value = category.description || '';
        document.getElementById('categoryImage').value = category.image || '';
        document.getElementById('categoryModal').style.display = 'block';
    }
}

// Save category
function saveCategory(event) {
    event.preventDefault();
    
    const categoryId = document.getElementById('categoryId').value;
    const categoryData = {
        name: document.getElementById('categoryName').value,
        description: document.getElementById('categoryDescription').value,
        image: document.getElementById('categoryImage').value
    };
    
    if (categoryId) {
        DataManager.updateCategory(categoryId, categoryData);
        window.alert('Category updated successfully!', 'success');
    } else {
        DataManager.addCategory(categoryData);
        window.alert('Category added successfully!', 'success');
    }
    
    closeModal('categoryModal');
    loadCategoriesAdmin();
}

// Delete category
function deleteCategory(id) {
    if (confirm('Are you sure you want to delete this category? All food items in this category will also be deleted.')) {
        DataManager.deleteCategory(id);
        showNotification('Category deleted successfully!', 'success');
        loadCategoriesAdmin();
        loadFoodsAdmin();
    }
}

// Show add food modal
function showAddFoodModal() {
    loadCategoryOptions();
    
    document.getElementById('foodModalTitle').textContent = 'Add Food Item';
    document.getElementById('foodId').value = '';
    document.getElementById('foodName').value = '';
    document.getElementById('foodDescription').value = '';
    document.getElementById('foodPrice').value = '';
    document.getElementById('foodCategory').value = '';
    document.getElementById('foodImage').value = '';
    document.getElementById('foodModal').style.display = 'block';
}

// Load category options
function loadCategoryOptions() {
    const categories = DataManager.getCategories();
    const select = document.getElementById('foodCategory');
    
    select.innerHTML = categories.map(category => 
        `<option value="${category.id}">${category.name}</option>`
    ).join('');
}

// Edit food
function editFood(id) {
    const foods = DataManager.getFoods();
    const food = foods.find(f => f.id === id);
    
    if (food) {
        loadCategoryOptions();
        
        document.getElementById('foodModalTitle').textContent = 'Edit Food Item';
        document.getElementById('foodId').value = food.id;
        document.getElementById('foodName').value = food.name;
        document.getElementById('foodDescription').value = food.description;
        document.getElementById('foodPrice').value = food.price;
        document.getElementById('foodCategory').value = food.category;
        document.getElementById('foodImage').value = food.image;
        document.getElementById('foodModal').style.display = 'block';
    }
}


// Close modal

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Save Food

function saveFood(event) {
    event.preventDefault();

    const foodId = document.getElementById('foodId').value;

    const foodData = {
        name: document.getElementById('foodName').value.trim(),
        description: document.getElementById('foodDescription').value.trim(),
        price: parseFloat(document.getElementById('foodPrice').value) || 0,
        category: document.getElementById('foodCategory').value,
        image: document.getElementById('foodImage').value.trim(),
        isAvailable: true
    };

    // Validate required fields
    if (!foodData.name || !foodData.category || !foodData.image) {
        alert('Please fill all required fields.');
        return;
    }

    // Add or update
    if (foodId) {
        DataManager.updateFood(foodId, foodData);
        window.alert('Food item updated successfully!', 'success');
    } else {
        DataManager.addFood(foodData);
        window.alert('Food item added successfully!', 'success');
    }

    // Close modal
    closeModal('foodModal');

    // Reload foods
    loadFoodsAdmin();

    // Reset form (optional, ensures next add is clean)
    document.getElementById('foodForm').reset();
    document.getElementById('foodId').value = '';
}

// Delete food
function deleteFood(id) {
    if (confirm('Are you sure you want to delete this food item?')) {
        DataManager.deleteFood(id);
        showNotification('Food item deleted successfully!', 'success');
        loadFoodsAdmin();
    }
}



const toggleBtn = document.getElementById("toggleSidebarBtn");
const sidebar = document.querySelector(".admin-sidebar");

toggleBtn.addEventListener("click", () => {
  sidebar.classList.toggle("open");
});


