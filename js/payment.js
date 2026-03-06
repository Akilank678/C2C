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
    DataManager.clearCart();
    
    closeModal('gpayModal');
    updateCartDisplay();
    updateCartCount();
    showNotification('Payment completed successfully!', 'success');
    printBill('GPay', total, 0);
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
    DataManager.clearCart();
    
    closeModal('cashModal');
    updateCartDisplay();
    updateCartCount();
    showNotification('Payment completed successfully!', 'success');
    printBill('Cash', 0, total);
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
    DataManager.clearCart();
    
    closeModal('splitModal');
    updateCartDisplay();
    updateCartCount();
    showNotification('Payment completed successfully!', 'success');
    printBill('Split', gpayAmount, cashAmount);
}

// Print bill
function printBill(paymentMethod, gpayAmount, cashAmount) {
    const cart = DataManager.getCart();
    const orderNumber = 'ORD-' + Date.now();
    const date = new Date();
    const total = DataManager.getCartTotal();
    
    document.getElementById('billOrderNumber').textContent = orderNumber;
    document.getElementById('billDate').textContent = date.toLocaleDateString();
    document.getElementById('billTime').textContent = date.toLocaleTimeString();
    document.getElementById('billPaymentMethod').textContent = paymentMethod;
    
    if (paymentMethod === 'Split') {
        document.getElementById('billSplitDetails').style.display = 'block';
        document.getElementById('billGpayAmount').textContent = `$${gpayAmount.toFixed(2)}`;
        document.getElementById('billCashAmount').textContent = `$${cashAmount.toFixed(2)}`;
    } else {
        document.getElementById('billSplitDetails').style.display = 'none';
    }
    
    let billItemsHtml = '';
    cart.forEach(item => {
        billItemsHtml += `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>$${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
        `;
    });
    document.getElementById('billItems').innerHTML = billItemsHtml;
    
    document.getElementById('billSubtotal').textContent = `$${total.toFixed(2)}`;
    document.getElementById('billTotal').textContent = `$${total.toFixed(2)}`;
    
    window.print();
}






// new



