// Admin Authentication

// Handle login
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    if (username === 'admin' && password === '1234') {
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