function showToast(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function openOrderModal(itemName = '') {
    const overlay = document.getElementById('orderModal');
    if (overlay) {
        overlay.querySelector('#etOrderItem').value = itemName;
        overlay.classList.add('active');
    }
}

function closeOrderModal() {
    const overlay = document.getElementById('orderModal');
    if (overlay) {
        overlay.classList.remove('active');
    }
}

function formatPrice(price) {
    try {
        const value = parseInt(price.replace(/,/g, ''), 10);
        if (isNaN(value)) return 'UGX: ' + price;
        return 'UGX: ' + value.toLocaleString('en-US');
    } catch (e) {
        return 'UGX: ' + price;
    }
}

function formatTimestamp(ts) {
    if (!ts) return '';
    const date = new Date(ts);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[date.getMonth()];
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${month} ${day}, ${year} ${hours}:${minutes}`;
}

function updateBadge(count) {
    const badge = document.getElementById('adminBadge');
    if (badge) {
        if (count > 0) {
            badge.textContent = count;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
}

function initOrderModal() {
    const btnSubmit = document.getElementById('btnSubmitOrder');
    if (!btnSubmit) return;

    btnSubmit.addEventListener('click', () => {
        const name = document.getElementById('etOrderName').value.trim();
        const contact = document.getElementById('etOrderContact').value.trim();
        const item = document.getElementById('etOrderItem').value.trim();

        if (!name || !contact || !item) {
            showToast('Please fill all fields');
            return;
        }

        btnSubmit.disabled = true;
        btnSubmit.textContent = 'Submitting...';

        const order = {
            customerName: name,
            contactNumber: contact,
            itemName: item,
            timestamp: Date.now(),
            isRead: false
        };

        const ordersRef = firebase.database().ref('orders');
        ordersRef.push(order)
            .then(() => {
                showToast('Order placed successfully! You will be contacted soon.');
                document.getElementById('etOrderName').value = '';
                document.getElementById('etOrderContact').value = '';
                document.getElementById('etOrderItem').value = '';
                closeOrderModal();
                btnSubmit.disabled = false;
                btnSubmit.textContent = 'Submit Order';
            })
            .catch(err => {
                showToast('Error: ' + err.message);
                btnSubmit.disabled = false;
                btnSubmit.textContent = 'Submit Order';
            });
    });
}

document.addEventListener('click', (e) => {
    if (e.target.id === 'orderModal') {
        closeOrderModal();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeOrderModal();
});
