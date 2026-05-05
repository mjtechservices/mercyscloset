let orderKeys = [];
let isFirstLoad = true;

function loadOrders() {
    const list = document.getElementById('ordersList');
    const spinner = document.getElementById('ordersSpinner');
    const emptyState = document.getElementById('ordersEmpty');

    if (spinner) spinner.style.display = 'flex';
    if (emptyState) emptyState.style.display = 'none';

    const ordersRef = firebase.database().ref('orders');
    ordersRef.on('value', (snapshot) => {
        if (spinner) spinner.style.display = 'none';

        const orders = [];
        orderKeys = [];
        const unreadIds = [];

        snapshot.forEach((child) => {
            const order = child.val();
            if (order) {
                order.key = child.key;
                orders.push(order);
                orderKeys.push(child.key);

                if (order.isRead === false) {
                    unreadIds.push(child.key);
                }
            }
        });

        orders.sort((a, b) => {
            const t1 = a.timestamp || 0;
            const t2 = b.timestamp || 0;
            return t2 - t1;
        });

        const unreadCount = unreadIds.length;
        updateBadge(unreadCount);

        if (isFirstLoad && unreadIds.length > 0) {
            markOrdersAsRead(unreadIds);
        }
        isFirstLoad = false;

        if (orders.length === 0) {
            if (emptyState) emptyState.style.display = 'block';
            if (list) list.innerHTML = '';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';

        if (list) {
            list.innerHTML = orders.map((o, i) => createOrderCard(o, i)).join('');
            attachOrderListeners();
        }
    });
}

function createOrderCard(order, index) {
    const unread = order.isRead === false;
    const name = order.customerName || 'Unknown';
    const contact = order.contactNumber || '';
    const item = order.itemName || '';
    const time = formatTimestamp(order.timestamp);

    return `
        <div class="order-card ${unread ? 'unread' : ''}" data-index="${index}">
            <div class="order-header">
                <div class="order-customer">${name}</div>
                <div class="order-time">${time}</div>
            </div>
            <div class="order-details">
                <div class="order-detail"><span>Item:</span> ${item}</div>
                <div class="order-detail"><span>Phone:</span> ${contact}</div>
            </div>
            <div class="order-actions">
                <button class="btn-call" onclick="callCustomer('${contact}')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1.02l-2.2 2.2z"/></svg>
                    Call
                </button>
                <button class="btn-delete-order" onclick="deleteOrder('${order.key}')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19a2 2 0 002 2h8a2 2 0 002-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                    Delete
                </button>
            </div>
        </div>
    `;
}

function attachOrderListeners() {
}

function callCustomer(phone) {
    window.location.href = 'tel:' + phone;
}

function deleteOrder(orderId) {
    if (!orderId) return;

    if (!confirm('Delete this order?')) return;

    firebase.database().ref('orders').child(orderId).remove()
        .then(() => showToast('Order deleted'))
        .catch(err => showToast('Error: ' + err.message));
}

function markOrdersAsRead(unreadIds) {
    const updates = {};
    unreadIds.forEach(id => {
        updates['orders/' + id + '/isRead'] = true;
    });
    firebase.database().ref().update(updates);
}
