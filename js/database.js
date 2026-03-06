const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'c2c_chicken_secret_key_2024';

// Middleware
app.use(cors({
    origin: ['http://127.0.0.1:5500', 'http://localhost:5500'],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database setup
const db = new sqlite3.Database('./c2c_chicken.db', (err) => {
    if (err) {
        console.error('Database connection error:', err);
    } else {
        console.log('✅ Connected to SQLite database');
        initializeDatabase();
    }
});

// Initialize database tables
function initializeDatabase() {
    // Create categories table
    db.run(`CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        description TEXT,
        image TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create foods table
    db.run(`CREATE TABLE IF NOT EXISTS foods (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        price REAL NOT NULL,
        category_id INTEGER,
        image TEXT NOT NULL,
        is_available INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE CASCADE
    )`);

    // Create orders table
    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_number TEXT UNIQUE,
        items TEXT NOT NULL,
        total REAL NOT NULL,
        payment_type TEXT CHECK(payment_type IN ('GPay', 'Cash', 'Split')),
        gpay_amount REAL DEFAULT 0,
        cash_amount REAL DEFAULT 0,
        status TEXT DEFAULT 'completed',
        seat_number INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create seats table
    db.run(`CREATE TABLE IF NOT EXISTS seats (
        seat_number INTEGER PRIMARY KEY,
        items TEXT DEFAULT '[]',
        total REAL DEFAULT 0,
        status TEXT DEFAULT 'available',
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Create users table for admin
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT DEFAULT 'admin'
    )`);

    // Insert default admin if not exists
    db.get("SELECT * FROM users WHERE username = 'admin'", (err, row) => {
        if (err) {
            console.error('Error checking admin:', err);
        } else if (!row) {
            const hashedPassword = bcrypt.hashSync('12345', 10);
            db.run("INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
                ['admin', hashedPassword, 'admin'],
                function(err) {
                    if (err) {
                        console.error('Error creating admin:', err);
                    } else {
                        console.log('✅ Default admin created');
                    }
                }
            );
        }
    });

    // Initialize seats (1-4)
    for (let i = 1; i <= 4; i++) {
        db.run(`INSERT OR IGNORE INTO seats (seat_number, items, total, status) 
                VALUES (?, '[]', 0, 'available')`, [i]);
    }

    console.log('✅ Database tables initialized');
}

// Authentication middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ success: false, message: 'No token provided' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ success: false, message: 'Invalid token' });
        }
        req.user = user;
        next();
    });
}

// ==================== AUTH ROUTES ====================
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Username and password required' 
        });
    }

    db.get("SELECT * FROM users WHERE username = ?", [username], (err, user) => {
        if (err) {
            console.error('Login error:', err);
            return res.status(500).json({ success: false, message: 'Server error' });
        }

        if (!user || !bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid username or password' 
            });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: { username: user.username, role: user.role }
        });
    });
});

// ==================== CATEGORY ROUTES ====================
app.get('/api/categories', (req, res) => {
    db.all("SELECT * FROM categories ORDER BY name", [], (err, rows) => {
        if (err) {
            console.error('Get categories error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        res.json({ success: true, data: rows });
    });
});

app.get('/api/categories/:id', (req, res) => {
    db.get("SELECT * FROM categories WHERE id = ?", [req.params.id], (err, row) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        if (!row) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }
        res.json({ success: true, data: row });
    });
});

app.post('/api/categories', authenticateToken, (req, res) => {
    const { name, description, image } = req.body;

    if (!name || !image) {
        return res.status(400).json({ 
            success: false, 
            message: 'Name and image are required' 
        });
    }

    db.run(
        "INSERT INTO categories (name, description, image) VALUES (?, ?, ?)",
        [name, description || '', image],
        function(err) {
            if (err) {
                if (err.message.includes('UNIQUE')) {
                    return res.status(400).json({ 
                        success: false, 
                        message: 'Category name already exists' 
                    });
                }
                console.error('Create category error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }

            db.get("SELECT * FROM categories WHERE id = ?", [this.lastID], (err, row) => {
                res.status(201).json({ 
                    success: true, 
                    message: 'Category created successfully',
                    data: row 
                });
            });
        }
    );
});

app.put('/api/categories/:id', authenticateToken, (req, res) => {
    const { name, description, image } = req.body;
    const updates = [];
    const values = [];

    if (name) {
        updates.push("name = ?");
        values.push(name);
    }
    if (description !== undefined) {
        updates.push("description = ?");
        values.push(description);
    }
    if (image) {
        updates.push("image = ?");
        values.push(image);
    }

    if (updates.length === 0) {
        return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    values.push(req.params.id);
    const query = `UPDATE categories SET ${updates.join(', ')} WHERE id = ?`;

    db.run(query, values, function(err) {
        if (err) {
            console.error('Update category error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }

        if (this.changes === 0) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        db.get("SELECT * FROM categories WHERE id = ?", [req.params.id], (err, row) => {
            res.json({ 
                success: true, 
                message: 'Category updated successfully',
                data: row 
            });
        });
    });
});

app.delete('/api/categories/:id', authenticateToken, (req, res) => {
    db.run("DELETE FROM categories WHERE id = ?", [req.params.id], function(err) {
        if (err) {
            console.error('Delete category error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }

        if (this.changes === 0) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        res.json({ 
            success: true, 
            message: 'Category deleted successfully' 
        });
    });
});

// ==================== FOOD ROUTES ====================
app.get('/api/foods', (req, res) => {
    const { category, search, available } = req.query;
    let query = `
        SELECT f.*, c.name as category_name 
        FROM foods f 
        LEFT JOIN categories c ON f.category_id = c.id
    `;
    const where = [];
    const params = [];

    if (category) {
        where.push("f.category_id = ?");
        params.push(category);
    }
    if (search) {
        where.push("f.name LIKE ?");
        params.push(`%${search}%`);
    }
    if (available === 'true') {
        where.push("f.is_available = 1");
    }

    if (where.length > 0) {
        query += " WHERE " + where.join(' AND ');
    }

    query += " ORDER BY f.name";

    db.all(query, params, (err, rows) => {
        if (err) {
            console.error('Get foods error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        res.json({ success: true, data: rows });
    });
});

app.get('/api/foods/category/:categoryId', (req, res) => {
    db.all(
        `SELECT f.*, c.name as category_name 
         FROM foods f 
         LEFT JOIN categories c ON f.category_id = c.id 
         WHERE f.category_id = ? AND f.is_available = 1 
         ORDER BY f.name`,
        [req.params.categoryId],
        (err, rows) => {
            if (err) {
                console.error('Get foods by category error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }
            res.json({ success: true, data: rows });
        }
    );
});

app.get('/api/foods/:id', (req, res) => {
    db.get(
        `SELECT f.*, c.name as category_name 
         FROM foods f 
         LEFT JOIN categories c ON f.category_id = c.id 
         WHERE f.id = ?`,
        [req.params.id],
        (err, row) => {
            if (err) {
                return res.status(500).json({ success: false, message: 'Database error' });
            }
            if (!row) {
                return res.status(404).json({ success: false, message: 'Food not found' });
            }
            res.json({ success: true, data: row });
        }
    );
});

app.post('/api/foods', authenticateToken, (req, res) => {
    const { name, description, price, category_id, image } = req.body;

    if (!name || !description || !price || !category_id || !image) {
        return res.status(400).json({ 
            success: false, 
            message: 'All fields are required' 
        });
    }

    db.run(
        `INSERT INTO foods (name, description, price, category_id, image) 
         VALUES (?, ?, ?, ?, ?)`,
        [name, description, price, category_id, image],
        function(err) {
            if (err) {
                console.error('Create food error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }

            db.get(
                `SELECT f.*, c.name as category_name 
                 FROM foods f 
                 LEFT JOIN categories c ON f.category_id = c.id 
                 WHERE f.id = ?`,
                [this.lastID],
                (err, row) => {
                    res.status(201).json({ 
                        success: true, 
                        message: 'Food created successfully',
                        data: row 
                    });
                }
            );
        }
    );
});

app.put('/api/foods/:id', authenticateToken, (req, res) => {
    const { name, description, price, category_id, image, is_available } = req.body;
    const updates = [];
    const values = [];

    if (name) {
        updates.push("name = ?");
        values.push(name);
    }
    if (description) {
        updates.push("description = ?");
        values.push(description);
    }
    if (price) {
        updates.push("price = ?");
        values.push(price);
    }
    if (category_id) {
        updates.push("category_id = ?");
        values.push(category_id);
    }
    if (image) {
        updates.push("image = ?");
        values.push(image);
    }
    if (is_available !== undefined) {
        updates.push("is_available = ?");
        values.push(is_available ? 1 : 0);
    }

    if (updates.length === 0) {
        return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    values.push(req.params.id);
    const query = `UPDATE foods SET ${updates.join(', ')} WHERE id = ?`;

    db.run(query, values, function(err) {
        if (err) {
            console.error('Update food error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }

        if (this.changes === 0) {
            return res.status(404).json({ success: false, message: 'Food not found' });
        }

        db.get(
            `SELECT f.*, c.name as category_name 
             FROM foods f 
             LEFT JOIN categories c ON f.category_id = c.id 
             WHERE f.id = ?`,
            [req.params.id],
            (err, row) => {
                res.json({ 
                    success: true, 
                    message: 'Food updated successfully',
                    data: row 
                });
            }
        );
    });
});

app.delete('/api/foods/:id', authenticateToken, (req, res) => {
    db.run("DELETE FROM foods WHERE id = ?", [req.params.id], function(err) {
        if (err) {
            console.error('Delete food error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }

        if (this.changes === 0) {
            return res.status(404).json({ success: false, message: 'Food not found' });
        }

        res.json({ 
            success: true, 
            message: 'Food deleted successfully' 
        });
    });
});

// ==================== ORDER ROUTES ====================
app.get('/api/orders', authenticateToken, (req, res) => {
    const { startDate, endDate, limit = 100 } = req.query;
    let query = "SELECT * FROM orders";
    const params = [];

    if (startDate && endDate) {
        query += " WHERE created_at BETWEEN ? AND ?";
        params.push(startDate, endDate);
    }

    query += " ORDER BY created_at DESC LIMIT ?";
    params.push(parseInt(limit));

    db.all(query, params, (err, rows) => {
        if (err) {
            console.error('Get orders error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }

        // Parse items JSON for each order
        const orders = rows.map(row => ({
            ...row,
            items: JSON.parse(row.items)
        }));

        res.json({ success: true, data: orders });
    });
});

app.post('/api/orders', (req, res) => {
    const { items, total, paymentType, gpayAmount, cashAmount, seatNumber } = req.body;

    if (!items || !total || !paymentType) {
        return res.status(400).json({ 
            success: false, 
            message: 'Missing required fields' 
        });
    }

    const orderNumber = 'ORD-' + Date.now();
    const itemsJson = JSON.stringify(items);

    db.run(
        `INSERT INTO orders (order_number, items, total, payment_type, gpay_amount, cash_amount, seat_number) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderNumber, itemsJson, total, paymentType, gpayAmount || 0, cashAmount || 0, seatNumber || null],
        function(err) {
            if (err) {
                console.error('Create order error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }

            // If order has seat number, clear the seat
            if (seatNumber) {
                db.run(
                    "UPDATE seats SET items = '[]', total = 0, status = 'available' WHERE seat_number = ?",
                    [seatNumber]
                );
            }

            db.get("SELECT * FROM orders WHERE id = ?", [this.lastID], (err, row) => {
                res.status(201).json({ 
                    success: true, 
                    message: 'Order created successfully',
                    data: { ...row, items: JSON.parse(row.items) }
                });
            });
        }
    );
});

app.get('/api/orders/stats/dashboard', authenticateToken, (req, res) => {
    const now = new Date();
    const startOfDay = new Date(now.setHours(0, 0, 0, 0)).toISOString();
    const endOfDay = new Date(now.setHours(23, 59, 59, 999)).toISOString();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999).toISOString();

    // Get daily orders
    db.all(
        "SELECT * FROM orders WHERE created_at BETWEEN ? AND ?",
        [startOfDay, endOfDay],
        (err, dailyOrders) => {
            if (err) {
                return res.status(500).json({ success: false, message: 'Database error' });
            }

            const daily = dailyOrders.map(o => ({ ...o, items: JSON.parse(o.items) }));
            const dailyTotal = daily.reduce((sum, o) => sum + o.total, 0);
            const dailyGpay = daily
                .filter(o => o.payment_type === 'GPay' || o.payment_type === 'Split')
                .reduce((sum, o) => sum + (o.gpay_amount || o.total), 0);
            const dailyCash = daily
                .filter(o => o.payment_type === 'Cash' || o.payment_type === 'Split')
                .reduce((sum, o) => sum + (o.cash_amount || o.total), 0);

            // Get monthly orders
            db.all(
                "SELECT * FROM orders WHERE created_at BETWEEN ? AND ?",
                [startOfMonth, endOfMonth],
                (err, monthlyOrders) => {
                    if (err) {
                        return res.status(500).json({ success: false, message: 'Database error' });
                    }

                    const monthly = monthlyOrders.map(o => ({ ...o, items: JSON.parse(o.items) }));
                    const monthlyTotal = monthly.reduce((sum, o) => sum + o.total, 0);
                    const monthlyGpay = monthly
                        .filter(o => o.payment_type === 'GPay' || o.payment_type === 'Split')
                        .reduce((sum, o) => sum + (o.gpay_amount || o.total), 0);
                    const monthlyCash = monthly
                        .filter(o => o.payment_type === 'Cash' || o.payment_type === 'Split')
                        .reduce((sum, o) => sum + (o.cash_amount || o.total), 0);

                    // Get total orders count
                    db.get("SELECT COUNT(*) as count FROM orders", [], (err, totalRow) => {
                        if (err) {
                            return res.status(500).json({ success: false, message: 'Database error' });
                        }

                        const totalOrders = totalRow.count;
                        const avgOrder = totalOrders > 0 ? monthlyTotal / totalOrders : 0;

                        // Get recent orders
                        db.all(
                            "SELECT * FROM orders ORDER BY created_at DESC LIMIT 5",
                            [],
                            (err, recentOrders) => {
                                if (err) {
                                    return res.status(500).json({ success: false, message: 'Database error' });
                                }

                                const recent = recentOrders.map(o => ({ 
                                    ...o, 
                                    items: JSON.parse(o.items) 
                                }));

                                res.json({
                                    success: true,
                                    data: {
                                        daily: { total: dailyTotal, gpay: dailyGpay, cash: dailyCash },
                                        monthly: { total: monthlyTotal, gpay: monthlyGpay, cash: monthlyCash },
                                        totalOrders,
                                        avgOrder,
                                        recentOrders: recent
                                    }
                                });
                            }
                        );
                    });
                }
            );
        }
    );
});

// ==================== SEAT ROUTES ====================
app.get('/api/seats', (req, res) => {
    db.all("SELECT * FROM seats ORDER BY seat_number", [], (err, rows) => {
        if (err) {
            console.error('Get seats error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }

        const seats = rows.map(row => ({
            ...row,
            items: JSON.parse(row.items)
        }));

        res.json({ success: true, data: seats });
    });
});

app.get('/api/seats/:seatNumber', (req, res) => {
    db.get("SELECT * FROM seats WHERE seat_number = ?", [req.params.seatNumber], (err, row) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        if (!row) {
            return res.status(404).json({ success: false, message: 'Seat not found' });
        }

        res.json({ 
            success: true, 
            data: { ...row, items: JSON.parse(row.items) } 
        });
    });
});

app.put('/api/seats/:seatNumber', (req, res) => {
    const { items } = req.body;
    const itemsJson = JSON.stringify(items || []);
    const total = (items || []).reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const status = items && items.length > 0 ? 'occupied' : 'available';

    db.run(
        `UPDATE seats SET items = ?, total = ?, status = ?, updated_at = CURRENT_TIMESTAMP 
         WHERE seat_number = ?`,
        [itemsJson, total, status, req.params.seatNumber],
        function(err) {
            if (err) {
                console.error('Update seat error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ success: false, message: 'Seat not found' });
            }

            db.get("SELECT * FROM seats WHERE seat_number = ?", [req.params.seatNumber], (err, row) => {
                res.json({ 
                    success: true, 
                    message: 'Seat updated successfully',
                    data: { ...row, items: JSON.parse(row.items) }
                });
            });
        }
    );
});

app.post('/api/seats/:seatNumber/items', (req, res) => {
    const { item } = req.body;

    db.get("SELECT * FROM seats WHERE seat_number = ?", [req.params.seatNumber], (err, row) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        if (!row) {
            return res.status(404).json({ success: false, message: 'Seat not found' });
        }

        const items = JSON.parse(row.items);
        const existingItem = items.find(i => i.id === item.id);

        if (existingItem) {
            existingItem.quantity += item.quantity || 1;
        } else {
            items.push({
                id: item.id,
                name: item.name,
                price: item.price,
                quantity: item.quantity || 1,
                image: item.image
            });
        }

        const itemsJson = JSON.stringify(items);
        const total = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);

        db.run(
            "UPDATE seats SET items = ?, total = ?, status = 'occupied' WHERE seat_number = ?",
            [itemsJson, total, req.params.seatNumber],
            function(err) {
                if (err) {
                    return res.status(500).json({ success: false, message: 'Database error' });
                }

                db.get("SELECT * FROM seats WHERE seat_number = ?", [req.params.seatNumber], (err, row) => {
                    res.json({ 
                        success: true, 
                        message: 'Item added to seat',
                        data: { ...row, items: JSON.parse(row.items) }
                    });
                });
            }
        );
    });
});

app.delete('/api/seats/:seatNumber/clear', (req, res) => {
    db.run(
        "UPDATE seats SET items = '[]', total = 0, status = 'available' WHERE seat_number = ?",
        [req.params.seatNumber],
        function(err) {
            if (err) {
                console.error('Clear seat error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ success: false, message: 'Seat not found' });
            }

            db.get("SELECT * FROM seats WHERE seat_number = ?", [req.params.seatNumber], (err, row) => {
                res.json({ 
                    success: true, 
                    message: 'Seat cleared',
                    data: { ...row, items: JSON.parse(row.items) }
                });
            });
        }
    );
});

// ==================== REPORT ROUTES ====================
app.get('/api/reports/sales', authenticateToken, (req, res) => {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
        return res.status(400).json({ 
            success: false, 
            message: 'Start date and end date are required' 
        });
    }

    db.all(
        "SELECT * FROM orders WHERE created_at BETWEEN ? AND ? ORDER BY created_at DESC",
        [startDate, endDate],
        (err, rows) => {
            if (err) {
                console.error('Sales report error:', err);
                return res.status(500).json({ success: false, message: 'Database error' });
            }

            const orders = rows.map(row => ({
                ...row,
                items: JSON.parse(row.items)
            }));

            // Calculate totals
            const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
            const gpayTotal = orders.reduce((sum, o) => sum + (o.gpay_amount || 0), 0);
            const cashTotal = orders.reduce((sum, o) => sum + (o.cash_amount || 0), 0);

            // Group by date
            const salesByDate = {};
            orders.forEach(order => {
                const date = order.created_at.split('T')[0];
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
                salesByDate[date].gpay += order.gpay_amount || 0;
                salesByDate[date].cash += order.cash_amount || 0;
            });

            // Payment breakdown
            const paymentBreakdown = {
                GPay: orders.filter(o => o.payment_type === 'GPay').length,
                Cash: orders.filter(o => o.payment_type === 'Cash').length,
                Split: orders.filter(o => o.payment_type === 'Split').length
            };

            res.json({
                success: true,
                data: {
                    period: { start: startDate, end: endDate },
                    summary: {
                        totalOrders: orders.length,
                        totalSales,
                        gpayTotal,
                        cashTotal,
                        averageOrder: orders.length > 0 ? totalSales / orders.length : 0
                    },
                    paymentBreakdown,
                    salesByDate: Object.entries(salesByDate).map(([date, data]) => ({
                        date,
                        ...data
                    })),
                    orders
                }
            });
        }
    );
});

// ==================== INITIAL DATA SEED ====================
app.post('/api/seed', authenticateToken, (req, res) => {
    const defaultCategories = [
        ['Fried Chicken', 'Crispy and juicy fried chicken', 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec'],
        ['Bucket Combos', 'Perfect for sharing', 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7'],
        ['Fried Momos', 'Delicious dumplings', 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9'],
        ['Burger', 'Juicy burgers', 'https://images.unsplash.com/photo-1562967916-eb82221dfb92'],
        ['Beverages', 'Refreshing drinks', 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f']
    ];

    db.serialize(() => {
        // Clear existing data
        db.run("DELETE FROM foods");
        db.run("DELETE FROM categories");

        // Insert categories
        const stmt = db.prepare("INSERT INTO categories (name, description, image) VALUES (?, ?, ?)");
        defaultCategories.forEach(cat => stmt.run(cat));
        stmt.finalize();

        // Get inserted categories
        db.all("SELECT id, name FROM categories", [], (err, categories) => {
            if (err) {
                return res.status(500).json({ success: false, message: 'Error seeding data' });
            }

            // Insert sample foods
            const foodStmt = db.prepare(
                "INSERT INTO foods (name, description, price, category_id, image) VALUES (?, ?, ?, ?, ?)"
            );

            const sampleFoods = [
                ['Classic Fried Chicken', 'Crispy and delicious', 12.99, categories[0]?.id, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec'],
                ['Spicy Wings', 'Hot and spicy chicken wings', 14.99, categories[0]?.id, 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7'],
                ['Family Bucket', '8 pcs fried chicken', 39.99, categories[1]?.id, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec'],
                ['Chicken Momos', 'Steamed chicken dumplings', 8.99, categories[2]?.id, 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9'],
                ['Chicken Burger', 'Grilled chicken burger', 10.99, categories[3]?.id, 'https://images.unsplash.com/photo-1562967916-eb82221dfb92'],
                ['French Fries', 'Crispy golden fries', 4.99, categories[4]?.id, 'https://images.unsplash.com/photo-1606755962773-d324e0c44610']
            ];

            sampleFoods.forEach(food => foodStmt.run(food));
            foodStmt.finalize();

            res.json({ 
                success: true, 
                message: 'Database seeded successfully' 
            });
        });
    });
});

// ==================== SERVER START ====================
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log('\n📝 API Endpoints:');
    console.log('   POST   /api/auth/login - Admin login');
    console.log('   GET    /api/categories - Get all categories');
    console.log('   POST   /api/categories - Create category (admin)');
    console.log('   GET    /api/foods - Get all foods');
    console.log('   POST   /api/foods - Create food (admin)');
    console.log('   GET    /api/orders - Get orders (admin)');
    console.log('   POST   /api/orders - Create order');
    console.log('   GET    /api/seats - Get all seats');
    console.log('   PUT    /api/seats/:number - Update seat');
    console.log('   GET    /api/reports/sales - Sales report (admin)');
    console.log('   POST   /api/seed - Seed database (admin)');
    console.log('\n🔑 Default Admin: username: admin, password: 12345');
});