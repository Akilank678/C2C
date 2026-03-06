// Reports Management

// Initialize reports
function initReports() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Set default dates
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

// Display custom report with proper formatting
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
    
    // Group by date for summary
    const salesByDate = {};
    orders.forEach(order => {
        const date = new Date(order.date).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit' 
        });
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
    
    // Summary Cards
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
        
        <h3 class="report-section-title">Sales Summary by Date</h3>
        <table class="report-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th class="text-center">Orders</th>
                    <th class="text-right">GPay</th>
                    <th class="text-right">Cash</th>
                    <th class="text-right">Total</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    // Sort dates in descending order (newest first)
    const sortedDates = Object.keys(salesByDate).sort((a, b) => new Date(b) - new Date(a));
    
    sortedDates.forEach(date => {
        const data = salesByDate[date];
        html += `
            <tr>
                <td>${date}</td>
                <td class="text-center">${data.count}</td>
                <td class="text-right">$${data.gpay.toFixed(2)}</td>
                <td class="text-right">$${data.cash.toFixed(2)}</td>
                <td class="text-right"><strong>$${data.total.toFixed(2)}</strong></td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
        
        <h3 class="report-section-title">Detailed Order List</h3>
        <table class="report-table">
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Date & Time</th>
                    <th>Items</th>
                    <th class="text-right">GPay</th>
                    <th class="text-right">Cash</th>
                    <th class="text-right">Total</th>
                    <th class="text-center">Payment</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    // Sort orders by date (newest first)
    const sortedOrders = orders.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedOrders.forEach(order => {
        const date = new Date(order.date);
        const formattedDate = date.toLocaleDateString('en-US', { 
            month: '2-digit', 
            day: '2-digit',
            year: 'numeric'
        });
        const formattedTime = date.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
        const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
        
        html += `
            <tr>
                <td>${order.id}</td>
                <td>${formattedDate} ${formattedTime}</td>
                <td class="text-center">${itemCount}</td>
                <td class="text-right">${order.gpayAmount ? '$' + order.gpayAmount.toFixed(2) : '-'}</td>
                <td class="text-right">${order.cashAmount ? '$' + order.cashAmount.toFixed(2) : '-'}</td>
                <td class="text-right"><strong>$${order.total.toFixed(2)}</strong></td>
                <td class="text-center"><span class="badge ${order.paymentType.toLowerCase()}">${order.paymentType}</span></td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

// Download custom PDF with proper formatting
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

// Generate PDF report with proper formatting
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
        doc.text(`GPay:$${gpayTotal.toFixed(2)}`, 14, 66);
        doc.text(`Cash: $${cashTotal.toFixed(2)}`, 14, 73);
        
        // Group by date for summary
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
        
        // Sales by Date Summary Table
        const summaryColumn = ["Date", "Orders", "GPay", "Cash", "Total"];
        const summaryRows = [];
        
        Object.keys(salesByDate).sort((a, b) => new Date(b) - new Date(a)).forEach(date => {
            const data = salesByDate[date];
            summaryRows.push([
                date,
                data.count.toString(),
                `$${data.gpay.toFixed(2)}`,
                `$${data.cash.toFixed(2)}`,
                `$${data.total.toFixed(2)}`
            ]);
        });
        
        doc.autoTable({
            startY: 80,
            head: [summaryColumn],
            body: summaryRows,
            theme: 'striped',
            headStyles: { fillColor: [230, 57, 70] },
            styles: { fontSize: 8 },
            columnStyles: {
                0: { cellWidth: 35 },
                1: { cellWidth: 15, halign: 'center' },
                2: { cellWidth: 25, halign: 'right' },
                3: { cellWidth: 25, halign: 'right' },
                4: { cellWidth: 25, halign: 'right' }
            }
        });
        
        // Detailed Orders Table on new page
        doc.addPage();
        doc.setFontSize(14);
        doc.setTextColor(230, 57, 70);
        doc.text('Detailed Order List', 14, 15);
        
        const detailColumn = ["Order ID", "Date", "Items", "GPay", "Cash", "Total", "Payment"];
        const detailRows = [];
        
        orders.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(order => {
            const date = new Date(order.date).toLocaleString();
            const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
            
            detailRows.push([
                order.id,
                date,
                itemCount.toString(),
                order.gpayAmount ? `$${order.gpayAmount.toFixed(2)}` : '-',
                order.cashAmount ? `$${order.cashAmount.toFixed(2)}` : '-',
                `$${order.total.toFixed(2)}`,
                order.paymentType
            ]);
        });
        
        doc.autoTable({
            startY: 25,
            head: [detailColumn],
            body: detailRows,
            theme: 'striped',
            headStyles: { fillColor: [230, 57, 70] },
            styles: { fontSize: 7 },
            columnStyles: {
                0: { cellWidth: 20 },
                1: { cellWidth: 30 },
                2: { cellWidth: 10, halign: 'center' },
                3: { cellWidth: 15, halign: 'right' },
                4: { cellWidth: 15, halign: 'right' },
                5: { cellWidth: 15, halign: 'right' },
                6: { cellWidth: 15, halign: 'center' }
            }
        });
        
    } else {
        doc.setFontSize(12);
        doc.text('No orders found for this period', 105, 50, { align: 'center' });
    }
    
    doc.save(`${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`);
}