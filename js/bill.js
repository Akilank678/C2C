// Payment Management


// Show GPay payment
function showGPayPayment() {
    const total = DataManager.getCartTotal();
    document.getElementById('gpayAmount').textContent = `₹${total.toFixed(2)}`;
    
    // Generate QR code
    const qrContainer = document.getElementById('qrContainer');
    qrContainer.innerHTML = '';
    
    const upiURL = `upi://pay?pa=c2c@oksbi&pn=C2C&am=${total}&cu=INR`;

    new QRCode(qrContainer, {
        text: upiURL,
        width: 200,
        height: 200
    });
    
    closeModal('paymentModal');
    document.getElementById('gpayModal').style.display = 'block';
}

// Complete GPay payment
function completeGPayPayment() {
    const cart = DataManager.getCart();
    const total = DataManager.getCartTotal();
    
    const order = {
        items: cart,
        total: total,
        paymentType: 'GPay',
        gpayAmount: total,
        cashAmount: 0,
        status: 'completed'
    };
    
    DataManager.addOrder(order);

    printBill('GPay', total, 0);

    DataManager.clearCart();
    
    closeModal('gpayModal');
    updateCartDisplay();
    updateCartCount();
    showNotification('Payment completed successfully!', 'success');
    
}

// Show cash payment
function showCashPayment() {
    const total = DataManager.getCartTotal();
    document.getElementById('cashAmount').textContent = `$${total.toFixed(2)}`;
    document.getElementById('amountReceived').value = '';
    document.getElementById('changeAmount').textContent = '$0.00';
    
    closeModal('paymentModal');
    document.getElementById('cashModal').style.display = 'block';
}

// Calculate change
function calculateChange() {
    const total = DataManager.getCartTotal();
    const received = parseFloat(document.getElementById('amountReceived').value) || 0;
    const change = received - total;
    
    document.getElementById('changeAmount').textContent = `$${Math.max(0, change).toFixed(2)}`;
}

// Complete cash payment
function completeCashPayment() {
    const received = parseFloat(document.getElementById('amountReceived').value);
    const total = DataManager.getCartTotal();
    
    if (received < total) {
        alert('Insufficient amount received!');
        return;
    }
    
    const cart = DataManager.getCart();
    
    const order = {
        items: cart,
        total: total,
        paymentType: 'Cash',
        gpayAmount: 0,
        cashAmount: total,
        status: 'completed'
    };
    
    DataManager.addOrder(order);

    printBill('Cash', 0, total);

    DataManager.clearCart();
    
    closeModal('cashModal');
    updateCartDisplay();
    updateCartCount();
    showNotification('Payment completed successfully!', 'success');
}

// Show split payment
function showSplitPayment() {
    const total = DataManager.getCartTotal();
    document.getElementById('splitTotal').textContent = `$${total.toFixed(2)}`;
    document.getElementById('gpaySplitAmount').value = '';
    document.getElementById('cashSplitAmount').value = '';
    document.getElementById('splitValidation').innerHTML = '';
    document.getElementById('splitQrContainer').style.display = 'none';
    document.getElementById('completeSplitBtn').disabled = true;
    
    closeModal('paymentModal');
    document.getElementById('splitModal').style.display = 'block';
}

// Validate split payment
function validateSplitPayment() {
    const total = DataManager.getCartTotal();
    const gpayAmount = parseFloat(document.getElementById('gpaySplitAmount').value) || 0;
    const cashAmount = parseFloat(document.getElementById('cashSplitAmount').value) || 0;
    const sum = gpayAmount + cashAmount;
    const validation = document.getElementById('splitValidation');
    const completeBtn = document.getElementById('completeSplitBtn');
    const qrContainer = document.getElementById('splitQrContainer');
    
    if (Math.abs(sum - total) < 0.01) {
        validation.className = 'split-validation valid';
        validation.innerHTML = '✓ Amounts match the total';
        completeBtn.disabled = false;
        
        if (gpayAmount > 0) {
            qrContainer.style.display = 'flex';
            qrContainer.innerHTML = '';
            new QRCode(qrContainer, {
                text: `gpay://payment?pa=goldencrispy@ok&pn=GoldenCrispy&am=${gpayAmount}&cu=PHP`,
                width: 150,
                height: 150
            });
        } else {
            qrContainer.style.display = 'none';
        }
    } else {
        validation.className = 'split-validation invalid';
        validation.innerHTML = `✗ Total must be $${total.toFixed(2)} (Current: $${sum.toFixed(2)})`;
        completeBtn.disabled = true;
        qrContainer.style.display = 'none';
    }
}

// Complete split payment
function completeSplitPayment() {
    const cart = DataManager.getCart();
    const total = DataManager.getCartTotal();
    const gpayAmount = parseFloat(document.getElementById('gpaySplitAmount').value);
    const cashAmount = parseFloat(document.getElementById('cashSplitAmount').value);
    
    const order = {
        items: cart,
        total: total,
        paymentType: 'Split',
        gpayAmount: gpayAmount,
        cashAmount: cashAmount,
        status: 'completed'
    };
    
    DataManager.addOrder(order);

    printBill('Split', gpayAmount, cashAmount);

    DataManager.clearCart();
    
    closeModal('splitModal');
    updateCartDisplay();
    updateCartCount();
    showNotification('Payment completed successfully!', 'success');
}

// Print bill with proper formatting
function printBill(paymentMethod, gpayAmount, cashAmount) {
    const cart = DataManager.getCart();
    const orderNumber = 'ORD-' + Date.now().toString().slice(-8);
    const date = new Date();
    const total = DataManager.getCartTotal();
    
    // Set bill details
    document.getElementById('billOrderNumber').textContent = orderNumber;
    document.getElementById('billDate').textContent = date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit' 
    });
    document.getElementById('billTime').textContent = date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
    });
    document.getElementById('billPaymentMethod').textContent = paymentMethod;
    
    // Show split details if applicable
    if (paymentMethod === 'Split') {
        document.getElementById('billSplitDetails').style.display = 'block';
        document.getElementById('billGpayAmount').textContent = `$${gpayAmount.toFixed(2)}`;
        document.getElementById('billCashAmount').textContent = `$${cashAmount.toFixed(2)}`;
    } else {
        document.getElementById('billSplitDetails').style.display = 'none';
    }
    
    // Generate bill items table with proper columns
    let billItemsHtml = '';
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        billItemsHtml += `
            <tr>
                <td>${item.name}</td>
                <td class="text-center">${item.quantity}</td>
                <td class="text-right">$${item.price.toFixed(2)}</td>
                <td class="text-right">$${itemTotal.toFixed(2)}</td>
            </tr>
        `;
    });
    document.getElementById('billItems').innerHTML = billItemsHtml;
    
    // Set totals
    document.getElementById('billSubtotal').textContent = `$${total.toFixed(2)}`;
    document.getElementById('billTotal').textContent = `$${total.toFixed(2)}`;
    
    // Print the bill
    window.print();
}

// Print bill with dynamic cart items
function printBill(paymentMethod, gpayAmount, cashAmount) {
    console.log('PrintBill function called'); // Debug log
    console.log('Payment Method:', paymentMethod); // Debug log
    
    // Get cart data
    const cart = DataManager.getCart();
    console.log('Cart data:', cart); // Debug log to see what's in cart
    
    // Check if cart exists and has items
    if (!cart || cart.length === 0) {
        console.error('Cart is empty or undefined');
        alert('Cannot print: Cart is empty');
        return;
    }
    
    // Generate order number
    const orderNumber = 'ORD-' + Date.now().toString().slice(-8);
    const date = new Date();
    
    // Calculate grand total
    let grandTotal = 0;
    
    // Generate bill items HTML
    let billItemsHtml = '';
    
    // Loop through each item in cart
    for (let i = 0; i < cart.length; i++) {
        const item = cart[i];
        console.log('Processing item:', item); // Debug log
        
        // Make sure item has all required properties
        const itemName = item.name || 'Unknown Item';
        const itemQty = item.quantity || 1;
        const itemPrice = item.price || 0;
        const itemTotal = itemQty * itemPrice;
        
        grandTotal += itemTotal;
        
        billItemsHtml += '<tr>';
        billItemsHtml += '<td>' + itemName + '</td>';
        billItemsHtml += '<td class="text-center">' + itemQty + '</td>';
        billItemsHtml += '<td class="text-right">$' + itemPrice.toFixed(2) + '</td>';
        billItemsHtml += '<td class="text-right">$' + itemTotal.toFixed(2) + '</td>';
        billItemsHtml += '</tr>';
    }
    
    console.log('Generated bill HTML:', billItemsHtml); // Debug log
    console.log('Grand Total:', grandTotal); // Debug log
    
    // Get bill template elements
    const billOrderNumber = document.getElementById('billOrderNumber');
    const billDate = document.getElementById('billDate');
    const billTime = document.getElementById('billTime');
    const billPaymentMethod = document.getElementById('billPaymentMethod');
    const billSplitDetails = document.getElementById('billSplitDetails');
    const billGpayAmount = document.getElementById('billGpayAmount');
    const billCashAmount = document.getElementById('billCashAmount');
    const billItems = document.getElementById('billItems');
    const billSubtotal = document.getElementById('billSubtotal');
    const billTotal = document.getElementById('billTotal');
    
    // Set bill header information (check if elements exist)
    if (billOrderNumber) billOrderNumber.textContent = orderNumber;
    if (billDate) billDate.textContent = date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit' 
    });
    if (billTime) billTime.textContent = date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
    });
    if (billPaymentMethod) billPaymentMethod.textContent = paymentMethod;
    
    // Handle split payment details
    if (billSplitDetails) {
        if (paymentMethod === 'Split') {
            billSplitDetails.style.display = 'block';
            if (billGpayAmount) billGpayAmount.textContent = '$' + (gpayAmount || 0).toFixed(2);
            if (billCashAmount) billCashAmount.textContent = '$' + (cashAmount || 0).toFixed(2);
        } else {
            billSplitDetails.style.display = 'none';
        }
    }
    
    // Insert items into bill table
    if (billItems) {
        billItems.innerHTML = billItemsHtml;
        console.log('Bill items element updated'); // Debug log
    } else {
        console.error('Bill items element not found');
    }
    
    // Set subtotal and grand total
    if (billSubtotal) billSubtotal.textContent = '$' + grandTotal.toFixed(2);
    if (billTotal) billTotal.textContent = '$' + grandTotal.toFixed(2);
    
    // Force a small delay to ensure DOM updates before printing
    setTimeout(function() {
        console.log('Printing bill...'); // Debug log
        window.print();
    }, 100);
}

