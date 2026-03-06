// Data Management System

const DataManager = {
    // Initialize default data
    init: function() {
        if (!localStorage.getItem('categories')) {
            const defaultCategories = [
                { 
                    id: '1', 
                    name: 'Fried Chicken', 
                    description: 'Crispy and juicy fried chicken',
                    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRqr8_iULX8bnbw9bP4AiHrPCDRWRfjfujCI8RO4km40fsYUno_VYrDM94&s=10'
                },
                { 
                    id: '2', 
                    name: 'Bucket Combos', 
                    description: 'Spicy and flavorful wings',
                    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQL1Z6OsCjoFAtx8KWG2OjkOEQX_4-1jRUOHSnXuECvtI5DQImCg0EWAI&s=10'
                },
                { 
                    id: '3', 
                    name: 'Fried Momos', 
                    description: 'Delicious chicken burgers',
                    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS5GG9FeZT2pyLFTvb2jEXEN6BuiHrS-_0QYK69DtJVe6_BFU0RkFyt16gE&s=10'
                },
                { 
                    id: '4', 
                    name: 'Burger', 
                    description: 'Tender chicken strips',
                    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ2fFpjpkwA77oipb_bykDibOOJDf4BAHXj2_pglJlO-0zpqPCdAV0bKmM&s=10'
                },
                { 
                    id: '5', 
                    name: 'Sandwich', 
                    description: 'Bite-sized chicken treats',
                    image: 'https://media.istockphoto.com/id/510482834/photo/sandwich-bread-tomato-lettuce-and-yellow-cheese.webp?b=1&s=612x612&w=0&k=20&c=TUZtCqiQMSE3fE98KM2sB75kAmL-XG3HpoO3fiAK3qA='
                },
                { 
                    id: '6', 
                    name: 'french Fries', 
                    description: 'Classic chicken sandwiches',
                    image: 'https://img.freepik.com/free-photo/delicious-fries-studio_23-2151846528.jpg?semt=ais_rp_progressive&w=740&q=80'
                },
                { 
                    id: '7', 
                    name: 'Wraps', 
                    description: 'Golden chicken nuggets',
                    image: 'https://img.freepik.com/premium-photo/shawarma-shaurma-chicken-roll-with-vegetable-salad-wooden-background-top-view_89816-50600.jpg'
                },
                { 
                    id: '8', 
                    name: 'Quick Bites-Veg', 
                    description: 'Meaty chicken drumsticks',
                    image: 'https://media.istockphoto.com/id/1018455976/photo/variety-of-beer-snack.jpg?s=612x612&w=0&k=20&c=fFNIdc654HIJMGTbwBT33wD4RUmAus_FR-GJPdQqXNw='
                },
                { 
                    id: '9', 
                    name: 'Quick Bites Non-Veg', 
                    description: 'Juicy chicken thighs',
                    image: 'https://www.foodrepublic.com/img/gallery/expert-reveals-popular-restaurant-menu-items-that-are-often-made-from-frozen-foods/intro-1718216000.jpg'
                },
                { 
                    id: '10', 
                    name: 'Scoop', 
                    description: 'Lean chicken breast',
                    image: 'https://images.unsplash.com/photo-1708782343454-5d66dda6e107?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8aWNlJTIwY3JlYW0lMjBzY29vcHxlbnwwfHwwfHx8MA%3D%3D'
                },
                { 
                    id: '11', 
                    name: 'Mojito', 
                    description: 'Fresh chicken wraps',
                    image: 'https://t4.ftcdn.net/jpg/01/23/32/61/360_F_123326173_I4KRQlgpQT1Hy88mOTZIjcZLDUr0IOeR.jpg'
                },
                { 
                    id: '12', 
                    name: 'Milkshake', 
                    description: 'Healthy chicken salads',
                    image: 'https://t4.ftcdn.net/jpg/02/33/00/19/360_F_233001977_ylLHVj9o2HAoEab4zzM6Kirms6I0XBCM.jpg'
                },
                { 
                    id: '13', 
                    name: 'Drink', 
                    description: 'Perfect for sharing',
                    image: 'https://t3.ftcdn.net/jpg/08/10/87/16/360_F_810871637_nbtzM00XgPePwuje52Z0UDVGY4F842iZ.jpg'
                },
            ];
            localStorage.setItem('categories', JSON.stringify(defaultCategories));
        }

        if (!localStorage.getItem('foods')) {
            this.generateFoodItems();
        }

        if (!localStorage.getItem('orders')) {
            localStorage.setItem('orders', JSON.stringify([]));
        }

        if (!localStorage.getItem('cart')) {
            localStorage.setItem('cart', JSON.stringify([]));
        }
    },

    // Generate food items
    generateFoodItems: function() {
        const foods = [];
        const categories = this.getCategories();
        
        const foodNames = {
            'Fried Chicken': ['Chicken Popcorn Medium', 'Chicken Popcorn Large', 'Fried Chicken-Regular', 'Fried Chicken-Drumsticks', 'Fried Chicken Wings(4pcs)', 'Fried Chicken Strips(4pcs)', 'Chicken Lolipop(4pcs)',],
            'Bucket Combos': [' Chicken Mini Bucket (4 pcs)',                     
                    'Fried Chicken Wings (8 pcs)',                             
                    'Fried Chicken Wings (12 pcs)',                            
                    'Fried ChickenStrips (8 pcs)',                               
                   ' Fried ChickenStrips (12 pcs)' ,                            
                    'Fried Chicken Regular (4 pcs)',                          
                    'Fried Chicken Drumstick (4 pcs)',                       
                    'Fried Chicken Family Bucket+Fries  (12 pcs)'],
            'Fried Momos': ['Mix Veg Momos (5pcs)',                  
                            'Corn Cheese Momo (5pcs) ',          
                            'Paneer Momos (5pcs)',                   
                           ' Chicken Momo (5pcs)' ,                 
                            'Chicken Peri Peri Momo (5pcs)',
                            'Chicken Tikka Momo (5pcs) '],
            'Burger': ['Veg burger' ,                                    
                            'Veg cheese burger',                         
                            'Paneer burger' ,                               
                           ' Paneer cheese burger' ,                 
                           'Chicken burger',                              
                            'Chicken cheese Burger',                  
                            'Fried chicken burger',                     
                            'Fried chicken cheese burger '],
            'Sandwich': ['Veg sandwich',                                  
                            'Veg Cheese Sandwich',                     
                            'Paneer Sandwich',                             
                            'Paneer Cheese Sandwich' ,               
                            'Corn Sandwich' ,                               
                            'Corn Cheese Sandwich',                    
                            'Chicken Sandwich',                           
                            'Chicken Cheese Sandwich' ,              
                            'Peri Peri Chicken Sandwich',              
                            'Peri Peri CHicken Cheese Sandwich'],
            'french Fries': ['Salted Fries',                                            
                            'Salt & Pepper Fries',                               
                            'Peri Peri Fries'],
            'Wraps': ['Regular',
                            'Large'],
            'Quick Bites-Veg': ['Veg Nuggets (6pcs)',                 
                               'Potato Cheese Ball (6pcs)',       
                                'Veg Roll (2pcs)',                        
                                'Veg Paneer Roll (2pcs)' ,           
                                'Cheese Corn Nuggets (6pcs ) '],
            'Quick Bites Non-Veg': ['Chicken Roll (2 pcs)',                 
                                    'Chicken Nuggets (5 pcs)',          
                                    'Chicken Cheese Ball(6 pcs)',
                                    'Chicken Finger (4 pcs)',             
                                    'Crab Lollipop (4 pcs)',              
                                    'Fish Finger (4 pcs)',                  
                                    'Prawn Medium (5 pcs)',             
                                    'Prawn Large (5 pcs)  '],
            'Scoop': ['Vanilla',                                        
                        'Strawberry',                                 
                        'Mango',                                        
                        'Chocolate',                                 
                        'Pista',                                            
                        'Butterscotch',                             
                        'Black currant'],
            'Mojito': ['virgin Mojito',                              
                            'Green Mint Mojito',                     
                            'Blue Curacao Mojito',                
                            'Mango Mojito',                            
                            'Orange Mojito',                           
                            'Pineapple Mojito',                     
                            'Blueberry Mojito '],
            'Milkshake': ['Vanilla',                                         
                            'Strawberry',                                 
                            'Mango',                                        
                            'Pista',                                            
                            'Chocolate' ,                                 
                            'Butterscotch',                             
                            'Black Currant',                            
                            'Dairy Milk',                                   
                            'Oreo ' ,                                          
                            'Kitkat',                                           
                            'Dark Fantasy   '],
            'Drink': ['ROSE MILK'],
            // 'offers': ['French Fries', 'Mashed Potatoes', 'Coleslaw', 'Mac & Cheese', 'Corn on the Cob', 'Biscuits', 'Gravy', 'Onion Rings', 'Mozzarella Sticks', 'Potato Wedges', 'Green Beans', 'Macaroni Salad']
        };

        const foodImages ={ 'fried chicken':[
            'https://www.licious.in/blog/wp-content/uploads/2020/12/Popcorn-Chicken.jpg','https://i.ytimg.com/vi/jYBGEZZL6xw/maxresdefault.jpg','https://img.freepik.com/premium-photo/fried-chicken-meal_1339-41056.jpg?semt=ais_hybrid&w=740&q=80','https://png.pngtree.com/png-clipart/20250514/original/pngtree-a-highly-detailed-realistic-image-of-golden-crunchy-fried-chicken-drumstick-png-image_20969428.png','https://img.freepik.com/premium-photo/fried-chicken-wings-with-various-sauces_266870-7844.jpg','https://img.freepik.com/premium-photo/crispy-chicken-tenders-strips-with-ketchup-black-background-top-view_89816-41008.jpg','https://img.freepik.com/free-photo/crispy-fried-chicken-plate-with-salad-carrot_1150-20212.jpg?semt=ais_rp_progressive&w=740&q=80',           
        ],'bucket comos':[
            'https://static.vecteezy.com/system/resources/thumbnails/048/961/883/small/red-white-bucket-of-delicious-crispy-fried-chicken-on-a-yellow-background-photo.jpg',''
        ]}
        //     'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        //     'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        //     'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        //     'https://images.unsplash.com/photo-1562967916-eb82221dfb92?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        //     'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        //     'https://images.unsplash.com/photo-1606755962773-d324e0c44610?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        // ]; 

        categories.forEach(category => {
            const names = foodNames[category.name] || Array(8).fill(`${category.name} Item`);
            
            for (let i = 0; i < 8; i++) {
                foods.push({
                    id: `food-${category.id}-${i + 1}`,
                    name: names[i],
                    description: `Delicious ${category.name.toLowerCase()} made with our special recipe. Crispy on the outside, juicy on the inside!`,
                    price: Math.floor(Math.random() * 200) + 50,
                    category: category.id,
                    image: foodImages[Math.floor(Math.random() * foodImages.length)],
                    isAvailable: true
                });
            }
        });

        localStorage.setItem('foods', JSON.stringify(foods));
    },

    // Categories CRUD
    getCategories: function() {
        return JSON.parse(localStorage.getItem('categories')) || [];
    },

    addCategory: function(category) {
        const categories = this.getCategories();
        category.id = Date.now().toString();
        categories.push(category);
        localStorage.setItem('categories', JSON.stringify(categories));
        return category;
    },

    updateCategory: function(id, updatedCategory) {
        const categories = this.getCategories();
        const index = categories.findIndex(c => c.id === id);
        if (index !== -1) {
            categories[index] = { ...categories[index], ...updatedCategory };
            localStorage.setItem('categories', JSON.stringify(categories));
            return categories[index];
        }
        return null;
    },

    deleteCategory: function(id) {
        const categories = this.getCategories();
        const filtered = categories.filter(c => c.id !== id);
        localStorage.setItem('categories', JSON.stringify(filtered));
        
        const foods = this.getFoods();
        const filteredFoods = foods.filter(f => f.category !== id);
        localStorage.setItem('foods', JSON.stringify(filteredFoods));
    },

    // Foods CRUD
    getFoods: function() {
        return JSON.parse(localStorage.getItem('foods')) || [];
    },

    getFoodsByCategory: function(categoryId) {
        const foods = this.getFoods();
        return foods.filter(f => f.category === categoryId);
    },

    getFoodById: function(id) {
        const foods = this.getFoods();
        return foods.find(f => f.id === id);
    },

    addFood: function(food) {
        const foods = this.getFoods();
        food.id = Date.now().toString();
        foods.push(food);
        localStorage.setItem('foods', JSON.stringify(foods));
        return food;
    },

    updateFood: function(id, updatedFood) {
        const foods = this.getFoods();
        const index = foods.findIndex(f => f.id === id);
        if (index !== -1) {
            foods[index] = { ...foods[index], ...updatedFood };
            localStorage.setItem('foods', JSON.stringify(foods));
            return foods[index];
        }
        return null;
    },

    deleteFood: function(id) {
        const foods = this.getFoods();
        const filtered = foods.filter(f => f.id !== id);
        localStorage.setItem('foods', JSON.stringify(filtered));
    },

    // Orders CRUD
    getOrders: function() {
        return JSON.parse(localStorage.getItem('orders')) || [];
    },

    addOrder: function(order) {
        const orders = this.getOrders();
        order.id = 'ORD-' + Date.now();
        order.date = new Date().toISOString();
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));
        return order;
    },

    getOrdersByDateRange: function(startDate, endDate) {
        const orders = this.getOrders();
        return orders.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate >= startDate && orderDate <= endDate;
        });
    },

    // Dashboard Data
    getDailyTotals: function() {
        const orders = this.getOrders();
        const today = new Date().toDateString();
        const todayOrders = orders.filter(order => new Date(order.date).toDateString() === today);
        
        return {
            total: todayOrders.reduce((sum, order) => sum + order.total, 0),
            gpay: todayOrders.filter(o => o.paymentType === 'GPay' || o.paymentType === 'Split')
                .reduce((sum, o) => sum + (o.gpayAmount || o.total), 0),
            cash: todayOrders.filter(o => o.paymentType === 'Cash' || o.paymentType === 'Split')
                .reduce((sum, o) => sum + (o.cashAmount || o.total), 0)
        };
    },

    getMonthlyTotals: function() {
        const orders = this.getOrders();
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthlyOrders = orders.filter(order => {
            const orderDate = new Date(order.date);
            return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
        });
        
        return {
            total: monthlyOrders.reduce((sum, order) => sum + order.total, 0),
            gpay: monthlyOrders.filter(o => o.paymentType === 'GPay' || o.paymentType === 'Split')
                .reduce((sum, o) => sum + (o.gpayAmount || o.total), 0),
            cash: monthlyOrders.filter(o => o.paymentType === 'Cash' || o.paymentType === 'Split')
                .reduce((sum, o) => sum + (o.cashAmount || o.total), 0)
        };
    },

    getTotalOrders: function() {
        return this.getOrders().length;
    },

    // Cart Management
    getCart: function() {
        return JSON.parse(localStorage.getItem('cart')) || [];
    },

    addToCart: function(food, quantity = 1) {
        const cart = this.getCart();
        const existingItem = cart.find(item => item.id === food.id);
        
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({
                id: food.id,
                name: food.name,
                price: food.price,
                image: food.image,
                quantity: quantity
            });
        }
        
        localStorage.setItem('cart', JSON.stringify(cart));
        return cart;
    },

    removeFromCart: function(foodId) {
        const cart = this.getCart();
        const filtered = cart.filter(item => item.id !== foodId);
        localStorage.setItem('cart', JSON.stringify(filtered));
        return filtered;
    },

    updateCartItemQuantity: function(foodId, quantity) {
        const cart = this.getCart();
        const item = cart.find(item => item.id === foodId);
        if (item && quantity > 0) {
            item.quantity = quantity;
        } else if (quantity <= 0) {
            return this.removeFromCart(foodId);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        return cart;
    },

    clearCart: function() {
        localStorage.setItem('cart', JSON.stringify([]));
        return [];
    },

    getCartTotal: function() {
        const cart = this.getCart();
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },

    getCartCount: function() {
        const cart = this.getCart();
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    }
};

// Initialize data
DataManager.init();



// notes card

document.addEventListener('DOMContentLoaded', function () {

    const noteField = document.getElementById('noteField');
    const saveBtn = document.getElementById('saveNoteBtn');

    if (!noteField || !saveBtn) {
        console.error('Note elements not found');
        return;
    }

    // Load saved note
    const savedNote = localStorage.getItem('foodNoteHidden');
    if (savedNote) {
        noteField.value = savedNote;
    }

    // Save note
    saveBtn.addEventListener('click', function (e) {
        e.preventDefault(); // prevents form refresh if inside form

        localStorage.setItem('foodNoteHidden', noteField.value);

        saveBtn.innerHTML = '✓ Saved';
        
        setTimeout(() => {
            saveBtn.innerHTML = '<i class="fa-regular fa-message"></i> Save note';
        }, 1200);
    });

});




// new

// Seat Management System

// Seat data structure
let seats = {
    1: { items: [], total: 0 },
    2: { items: [], total: 0 },
    3: { items: [], total: 0 },
    4: { items: [], total: 0 }
};

let currentSeat = null;

// Initialize seats from localStorage if available
function initSeats() {
    const savedSeats = localStorage.getItem('seats');
    if (savedSeats) {
        seats = JSON.parse(savedSeats);
    }
    updateAllSeatsDisplay();
}

// Save seats to localStorage
function saveSeats() {
    localStorage.setItem('seats', JSON.stringify(seats));
}

// Show foods for specific seat
function showFoodsForSeat(seatNumber) {
    currentSeat = seatNumber;
    document.getElementById('selectedSeatDisplay').textContent = `Seat ${seatNumber}`;
    
    // Get current category if any
    const currentCategory = document.querySelector('.categories-section').style.display === 'none' 
        ? selectedCategoryId : null;
    
    // Load foods based on current view
    loadSeatFoods(currentCategory);
    
    document.getElementById('seatFoodModal').style.display = 'block';
}

// Load foods in seat modal
function loadSeatFoods(categoryId = null) {
    const grid = document.getElementById('seatFoodGrid');
    let foods = [];
    
    if (categoryId) {
        foods = DataManager.getFoodsByCategory(categoryId);
    } else {
        foods = DataManager.getFoods();
    }
    
    grid.innerHTML = foods.map(food => `
        <div class="seat-food-item" onclick="addToSeat('${currentSeat}', '${food.id}')">
            <div class="seat-food-image" style="background-image: url('${food.image}')"></div>
            <div class="seat-food-info">
                <h4>${food.name}</h4>
                <div class="seat-food-price">₱${food.price.toFixed(2)}</div>
            </div>
        </div>
    `).join('');
}

// Add item to seat
function addToSeat(seatNumber, foodId) {
    const food = DataManager.getFoodById(foodId);
    if (!food) return;
    
    const seat = seats[seatNumber];
    const existingItem = seat.items.find(item => item.id === foodId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        seat.items.push({
            id: food.id,
            name: food.name,
            price: food.price,
            quantity: 1
        });
    }
    
    updateSeatTotal(seatNumber);
    saveSeats();
    updateSeatDisplay(seatNumber);
    showNotification(`Added to Seat ${seatNumber}`, 'success');
}

// Update seat total
function updateSeatTotal(seatNumber) {
    const seat = seats[seatNumber];
    seat.total = seat.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

// Update quantity in seat
function updateSeatItemQuantity(seatNumber, foodId, change) {
    const seat = seats[seatNumber];
    const item = seat.items.find(item => item.id === foodId);
    
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            seat.items = seat.items.filter(i => i.id !== foodId);
        }
        updateSeatTotal(seatNumber);
        saveSeats();
        updateSeatDisplay(seatNumber);
    }
}

// Remove item from seat
function removeFromSeat(seatNumber, foodId) {
    const seat = seats[seatNumber];
    seat.items = seat.items.filter(item => item.id !== foodId);
    updateSeatTotal(seatNumber);
    saveSeats();
    updateSeatDisplay(seatNumber);
    showNotification(`Removed from Seat ${seatNumber}`, 'info');
}

// Clear seat
function clearSeat(seatNumber) {
    if (confirm(`Clear all items from Seat ${seatNumber}?`)) {
        seats[seatNumber] = { items: [], total: 0 };
        saveSeats();
        updateSeatDisplay(seatNumber);
        showNotification(`Seat ${seatNumber} cleared`, 'info');
    }
}

// Update single seat display
function updateSeatDisplay(seatNumber) {
    const seat = seats[seatNumber];
    const itemsContainer = document.getElementById(`seatItems${seatNumber}`);
    const totalElement = document.getElementById(`seatTotal${seatNumber}`);
    const payBtn = document.getElementById(`seatPayBtn${seatNumber}`);
    const statusElement = document.getElementById(`seatStatus${seatNumber}`);
    const seatCard = document.querySelector(`.seat-card[data-seat="${seatNumber}"]`);
    
    if (seat.items.length === 0) {
        itemsContainer.innerHTML = '<div class="empty-seat">No items added</div>';
        totalElement.textContent = '₱0.00';
        payBtn.disabled = true;
        statusElement.textContent = 'Available';
        statusElement.className = 'seat-status available';
        seatCard.classList.remove('occupied');
    } else {
        itemsContainer.innerHTML = seat.items.map(item => `
            <div class="seat-item">
                <div class="seat-item-info">
                    <div class="seat-item-name">${item.name}</div>
                    <div class="seat-item-price">₱${item.price.toFixed(2)}</div>
                </div>
                <div class="seat-item-qty">
                    <button onclick="updateSeatItemQuantity(${seatNumber}, '${item.id}', -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span>${item.quantity}</span>
                    <button onclick="updateSeatItemQuantity(${seatNumber}, '${item.id}', 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button onclick="removeFromSeat(${seatNumber}, '${item.id}')" style="color: #e74c3c;">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
        totalElement.textContent = `₱${seat.total.toFixed(2)}`;
        payBtn.disabled = false;
        statusElement.textContent = 'Occupied';
        statusElement.className = 'seat-status occupied';
        seatCard.classList.add('occupied');
    }
}

// Update all seats display
function updateAllSeatsDisplay() {
    for (let i = 1; i <= 4; i++) {
        updateSeatDisplay(i);
    }
}

// Pay for seat
function payForSeat(seatNumber) {
    const seat = seats[seatNumber];
    if (seat.items.length === 0) {
        alert('No items in this seat!');
        return;
    }
    
    // Create order from seat items
    const order = {
        items: seat.items.map(item => ({
            name: item.name,
            qty: item.quantity,
            price: item.price,
            total: item.price * item.quantity
        })),
        total: seat.total,
        paymentType: 'Cash', // Default, can be changed in payment modal
        date: new Date().toISOString()
    };
    
    // Add order to DataManager
    DataManager.addOrder(order);
    
    // Clear the seat
    clearSeat(seatNumber);
    
    // Show payment modal with total
    showPaymentModalWithAmount(seat.total);
}

// Show payment modal with specific amount
function showPaymentModalWithAmount(amount) {
    // Update payment modals with the amount
    document.getElementById('gpayAmount').textContent = `₱${amount.toFixed(2)}`;
    document.getElementById('cashAmount').textContent = `₱${amount.toFixed(2)}`;
    
    // Show payment method selection
    document.getElementById('paymentModal').style.display = 'block';
}

// Close seat food modal
function closeSeatFoodModal() {
    document.getElementById('seatFoodModal').style.display = 'none';
    currentSeat = null;
}

// Modify existing showFoods function to update seat modal if open
const originalShowFoods = window.showFoods;
window.showFoods = function(categoryId) {
    if (originalShowFoods) originalShowFoods(categoryId);
    
    // If seat modal is open, update its food list
    if (document.getElementById('seatFoodModal').style.display === 'block' && currentSeat) {
        loadSeatFoods(categoryId);
    }
};

// Initialize seats on page load
document.addEventListener('DOMContentLoaded', function() {
    initSeats();
});

// Make functions globally available
window.showFoodsForSeat = showFoodsForSeat;
window.addToSeat = addToSeat;
window.updateSeatItemQuantity = updateSeatItemQuantity;
window.removeFromSeat = removeFromSeat;
window.clearSeat = clearSeat;
window.payForSeat = payForSeat;
window.closeSeatFoodModal = closeSeatFoodModal;



// ============================================
// SEAT COMPLETION FUNCTIONS FOR ALL SEATS
// ============================================

// Main function to complete any seat order
function completeSeatOrder(seatNumber) {
    console.log('Completing seat:', seatNumber);
    
    // Get the seat data
    const seat = seats[seatNumber];
    
    // Check if seat has items
    if (!seat || !seat.items || seat.items.length === 0) {
        alert(`❌ Seat ${seatNumber} has no items to complete!`);
        return;
    }
    
    // Show summary of items
    let itemSummary = "Items to move to cart:\n";
    seat.items.forEach(item => {
        // itemSummary += `- ${item.name} x ${item.quantity} = ₱${(item.price * item.quantity).toFixed(2)}\n`;
    });
    // itemSummary += `\nTotal: ₱${seat.total.toFixed(2)}`;
    
    // Ask for confirmation
    if (!confirm(`Complete order for Seat ${seatNumber}?\n\n${itemSummary}\n\nClick OK to move items to cart and proceed to payment.`)) {
        return;
    }
    
    // Get current cart
    let cart = DataManager.getCart();
    if (!cart) cart = [];
    
    console.log('Current cart before:', cart);
    console.log('Seat items to add:', seat.items);
    
    // Add each seat item to cart
    seat.items.forEach(seatItem => {
        // Make sure seatItem has all required properties
        const itemToAdd = {
            id: seatItem.id,
            name: seatItem.name,
            price: seatItem.price,
            quantity: seatItem.quantity,
            image: seatItem.image || 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        };
        
        // Check if item already exists in cart
        const existingItemIndex = cart.findIndex(item => item.id === seatItem.id);
        
        if (existingItemIndex >= 0) {
            // If exists, increase quantity
            cart[existingItemIndex].quantity += seatItem.quantity;
            console.log(`Updated existing item: ${seatItem.name}, new quantity: ${cart[existingItemIndex].quantity}`);
        } else {
            // If new item, add to cart
            cart.push(itemToAdd);
            console.log(`Added new item to cart: ${seatItem.name}`);
        }
    });
    
    console.log('Cart after adding items:', cart);
    
    // Save updated cart to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Clear the seat items
    seats[seatNumber] = { items: [], total: 0 };
    
    // Save seats to localStorage
    localStorage.setItem('seats', JSON.stringify(seats));
    
    // Update the seat display
    updateSeatDisplay(seatNumber);
    
    // Update cart display if functions exist
    if (typeof window.updateCartDisplay === 'function') {
        window.updateCartDisplay();
    }
    if (typeof window.updateCartCount === 'function') {
        window.updateCartCount();
    }
    
    // Show success message
    alert(`✅ Seat ${seatNumber} order moved to cart!\n\nPlease complete payment in the cart.`);
    
    // Open cart panel
    const cartPanel = document.getElementById('cartPanel');
    const cartOverlay = document.getElementById('cartOverlay');
    if (cartPanel && cartOverlay) {
        cartPanel.classList.add('open');
        cartOverlay.style.display = 'block';
    }
    
    // Open payment modal after a short delay
    setTimeout(function() {
        // Close cart panel
        if (cartPanel) cartPanel.classList.remove('open');
        if (cartOverlay) cartOverlay.style.display = 'none';
        
        // Open payment modal
        const paymentModal = document.getElementById('paymentModal');
        if (paymentModal) {
            paymentModal.style.display = 'block';
        }
    }, 1500);
}

// Update seat display function (replace your existing one)
function updateSeatDisplay(seatNumber) {
    console.log('Updating display for seat:', seatNumber);
    
    const seat = seats[seatNumber];
    const itemsContainer = document.getElementById(`seatItems${seatNumber}`);
    const totalElement = document.getElementById(`seatTotal${seatNumber}`);
    const completeBtn = document.getElementById(`seatCompleteBtn${seatNumber}`);
    const statusElement = document.getElementById(`seatStatus${seatNumber}`);
    const seatCard = document.querySelector(`.seat-card[data-seat="${seatNumber}"]`);
    
    if (!itemsContainer || !totalElement || !completeBtn || !statusElement) {
        console.log('Some seat elements not found for seat', seatNumber);
        return;
    }
    
    if (!seat.items || seat.items.length === 0) {
        // Empty seat
        itemsContainer.innerHTML = '<div class="empty-seat">No items added</div>';
        totalElement.textContent = '₱0.00';
        completeBtn.disabled = true;
        statusElement.textContent = 'Available';
        statusElement.className = 'seat-status available';
        if (seatCard) seatCard.classList.remove('occupied');
    } else {
        // Occupied seat - show items
        let itemsHtml = '';
        let total = 0;
        
        seat.items.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            
            itemsHtml += `
                <div class="seat-item">
                    <div class="seat-item-info">
                        <div class="seat-item-name">${item.name}</div>
                        <div class="seat-item-price">₱${item.price.toFixed(2)}</div>
                    </div>
                    <div class="seat-item-qty">
                        <button onclick="updateSeatItemQuantity(${seatNumber}, '${item.id}', -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span>${item.quantity}</span>
                        <button onclick="updateSeatItemQuantity(${seatNumber}, '${item.id}', 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                        <button onclick="removeFromSeat(${seatNumber}, '${item.id}')" style="color: #e74c3c;">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        
        itemsContainer.innerHTML = itemsHtml;
        totalElement.textContent = `₱${total.toFixed(2)}`;
        completeBtn.disabled = false;
        statusElement.textContent = 'Occupied';
        statusElement.className = 'seat-status occupied';
        if (seatCard) seatCard.classList.add('occupied');
        
        // Update seat total in data
        seat.total = total;
    }
}

// Update seat item quantity
function updateSeatItemQuantity(seatNumber, foodId, change) {
    const seat = seats[seatNumber];
    const itemIndex = seat.items.findIndex(item => item.id === foodId);
    
    if (itemIndex >= 0) {
        seat.items[itemIndex].quantity += change;
        
        if (seat.items[itemIndex].quantity <= 0) {
            // Remove item if quantity becomes 0 or less
            seat.items.splice(itemIndex, 1);
        }
        
        // Recalculate total
        seat.total = seat.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        // Save to localStorage
        localStorage.setItem('seats', JSON.stringify(seats));
        
        // Update display
        updateSeatDisplay(seatNumber);
    }
}

// Remove item from seat
function removeFromSeat(seatNumber, foodId) {
    if (!confirm('Remove this item from seat?')) return;
    
    const seat = seats[seatNumber];
    seat.items = seat.items.filter(item => item.id !== foodId);
    seat.total = seat.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Save to localStorage
    localStorage.setItem('seats', JSON.stringify(seats));
    
    // Update display
    updateSeatDisplay(seatNumber);
}

// Clear all items from a seat
function clearSeat(seatNumber) {
    if (!confirm(`Clear all items from Seat ${seatNumber}?`)) return;
    
    seats[seatNumber] = { items: [], total: 0 };
    localStorage.setItem('seats', JSON.stringify(seats));
    updateSeatDisplay(seatNumber);
}

// Initialize seats function (call this when page loads)
function initSeats() {
    console.log('Initializing seats...');
    
    // Load seats from localStorage or create default
    const savedSeats = localStorage.getItem('seats');
    if (savedSeats) {
        try {
            seats = JSON.parse(savedSeats);
        } catch(e) {
            console.error('Error parsing seats:', e);
            seats = {
                1: { items: [], total: 0 },
                2: { items: [], total: 0 },
                3: { items: [], total: 0 },
                4: { items: [], total: 0 }
            };
        }
    } else {
        seats = {
            1: { items: [], total: 0 },
            2: { items: [], total: 0 },
            3: { items: [], total: 0 },
            4: { items: [], total: 0 }
        };
    }
    
    // Update all seat displays
    for (let i = 1; i <= 4; i++) {
        updateSeatDisplay(i);
    }
}

// Save seats to localStorage
function saveSeats() {
    localStorage.setItem('seats', JSON.stringify(seats));
}

// Make all functions globally available
window.completeSeatOrder = completeSeatOrder;
window.updateSeatDisplay = updateSeatDisplay;
window.updateSeatItemQuantity = updateSeatItemQuantity;
window.removeFromSeat = removeFromSeat;
window.clearSeat = clearSeat;
window.initSeats = initSeats;
window.saveSeats = saveSeats;



// search bar

// Search function for seat food
function searchSeatFood() {
    const searchInput = document.getElementById('seatFoodSearch');
    const searchTerm = searchInput.value.toLowerCase().trim();
    const grid = document.getElementById('seatFoodGrid');
    
    // Get all food items from the grid
    const foodItems = grid.querySelectorAll('.seat-food-item');
    
    foodItems.forEach(item => {
        const foodName = item.querySelector('h4').textContent.toLowerCase();
        const foodPrice = item.querySelector('.seat-food-price').textContent.toLowerCase();
        
        // Check if search term matches food name or price
        if (foodName.includes(searchTerm) || foodPrice.includes(searchTerm)) {
            item.style.display = ''; // Show item
        } else {
            item.style.display = 'none'; // Hide item
        }
    });
    
    // Optional: Show "no results" message if all items are hidden
    const visibleItems = Array.from(foodItems).filter(item => item.style.display !== 'none');
    if (visibleItems.length === 0) {
        // Check if no results message already exists
        let noResults = grid.querySelector('.no-search-results');
        if (!noResults) {
            noResults = document.createElement('div');
            noResults.className = 'no-search-results';
            noResults.textContent = 'No matching food items found';
            noResults.style.cssText = 'grid-column: 1/-1; text-align: center; padding: 20px; color: #666;';
            grid.appendChild(noResults);
        }
    } else {
        // Remove no results message if it exists
        const noResults = grid.querySelector('.no-search-results');
        if (noResults) {
            noResults.remove();
        }
    }
}