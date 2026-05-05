let imageFile = null;
let productKeys = [];

function initAdmin() {
    const saved = sessionStorage.getItem('adminAuth');
    if (saved === 'true') {
        showAdminDashboard();
    }

    const loginForm = document.getElementById('adminLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const btnVerify = document.getElementById('btnVerify');
    if (btnVerify) {
        btnVerify.addEventListener('click', handleLogin);
    }

    const btnPickImage = document.getElementById('btnPickImage');
    if (btnPickImage) {
        btnPickImage.addEventListener('click', () => {
            document.getElementById('imageInput').click();
        });
    }

    const imageInput = document.getElementById('imageInput');
    if (imageInput) {
        imageInput.addEventListener('change', handleImageSelect);
    }

    const btnUpload = document.getElementById('btnUpload');
    if (btnUpload) {
        btnUpload.addEventListener('click', uploadProduct);
    }

    const btnManage = document.getElementById('btnManageProducts');
    if (btnManage) {
        btnManage.addEventListener('click', showManageProducts);
    }

    const priceInput = document.getElementById('etProductPrice');
    if (priceInput) {
        priceInput.addEventListener('input', formatPriceInput);
    }
}

function handleLogin(e) {
    if (e) e.preventDefault();
    const input = document.getElementById('etAccessCode');
    const code = input ? input.value.trim() : '';

    if (code === ADMIN_CODE) {
        sessionStorage.setItem('adminAuth', 'true');
        showAdminDashboard();
    } else {
        showToast('Incorrect access code');
    }
}

function showAdminDashboard() {
    const login = document.getElementById('adminLogin');
    const dashboard = document.getElementById('adminDashboard');
    if (login) login.style.display = 'none';
    if (dashboard) dashboard.style.display = 'block';

    loadOrders();
    loadManageProducts();
}

function switchAdminTab(tabId) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));

    const tab = document.querySelector(`[data-tab="${tabId}"]`);
    const panel = document.getElementById(tabId);
    if (tab) tab.classList.add('active');
    if (panel) panel.classList.add('active');
}

function handleImageSelect(e) {
    const file = e.target.files[0];
    if (!file) return;

    imageFile = file;
    const preview = document.getElementById('imagePreview');
    if (preview) {
        const reader = new FileReader();
        reader.onload = (ev) => {
            preview.innerHTML = `<img src="${ev.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
}

function formatPriceInput(e) {
    const input = e.target;
    let digits = input.value.replace(/,/g, '').replace(/\D/g, '');
    if (digits === '') {
        input.value = '';
        return;
    }
    const value = parseInt(digits, 10);
    input.value = value.toLocaleString('en-US');
}

function uploadProduct() {
    const name = document.getElementById('etProductName').value.trim();
    const price = document.getElementById('etProductPrice').value.trim().replace(/,/g, '');

    if (!name || !price) {
        showToast('Please fill all fields');
        return;
    }

    if (!imageFile) {
        showToast('Please select an image');
        return;
    }

    const progressBar = document.getElementById('uploadProgress');
    const btnUpload = document.getElementById('btnUpload');
    if (progressBar) progressBar.classList.add('active');
    if (btnUpload) btnUpload.disabled = true;

    const formData = new FormData();
    formData.append('file', imageFile);
    formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
    formData.append('folder', CLOUDINARY_CONFIG.folder);

    fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`, {
        method: 'POST',
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.error) throw new Error(data.error.message);

        const product = {
            productName: name,
            price: price,
            imageUrl: data.secure_url,
            timestamp: Date.now()
        };

        return firebase.database().ref('trending').push(product);
    })
    .then(() => {
        if (progressBar) progressBar.classList.remove('active');
        if (btnUpload) btnUpload.disabled = false;
        showToast('Product uploaded successfully!');

        document.getElementById('etProductName').value = '';
        document.getElementById('etProductPrice').value = '';
        imageFile = null;
        document.getElementById('imageInput').value = '';
        document.getElementById('imagePreview').innerHTML = '<div class="placeholder">Click to select an image</div>';
    })
    .catch(err => {
        if (progressBar) progressBar.classList.remove('active');
        if (btnUpload) btnUpload.disabled = false;
        showToast('Upload failed: ' + err.message);
    });
}

function showManageProducts() {
    loadManageProducts();
    switchAdminTab('managePanel');
    document.querySelector('[data-tab="managePanel"]').classList.add('active');
    document.querySelector('[data-tab="uploadPanel"]').classList.remove('active');
    document.querySelector('[data-tab="ordersPanel"]').classList.remove('active');
}

function loadManageProducts() {
    const list = document.getElementById('manageProductsList');
    const spinner = document.getElementById('manageSpinner');
    const emptyState = document.getElementById('manageEmpty');

    if (spinner) spinner.style.display = 'flex';
    if (emptyState) emptyState.style.display = 'none';

    const trendingRef = firebase.database().ref('trending');
    trendingRef.on('value', (snapshot) => {
        if (spinner) spinner.style.display = 'none';

        const products = [];
        productKeys = [];

        snapshot.forEach((child) => {
            const product = child.val();
            if (product) {
                product.key = child.key;
                products.push(product);
                productKeys.push(child.key);
            }
        });

        products.sort((a, b) => {
            const t1 = a.timestamp || 0;
            const t2 = b.timestamp || 0;
            return t2 - t1;
        });

        if (products.length === 0) {
            if (emptyState) emptyState.style.display = 'block';
            if (list) list.innerHTML = '';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';

        if (list) {
            list.innerHTML = products.map((p, i) => createManageProductItem(p, i)).join('');
        }
    });
}

function createManageProductItem(product, index) {
    const name = product.productName || 'Unnamed';
    const price = formatPrice(product.price || '0');
    const imageUrl = product.imageUrl || '';

    return `
        <div class="manage-product-item">
            <img src="${imageUrl}" alt="${name}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 60 60%22><rect fill=%22%23E0E0E0%22 width=%2260%22 height=%2260%22/></svg>'">
            <div class="manage-product-info">
                <div class="name">${name}</div>
                <div class="price">${price}</div>
            </div>
            <button class="btn-delete-order" onclick="deleteProduct('${product.key}')" style="padding:6px 12px;font-size:0.8rem;">Delete</button>
        </div>
    `;
}

function deleteProduct(productKey) {
    if (!productKey) return;
    if (!confirm('Delete this product?')) return;

    firebase.database().ref('trending').child(productKey).remove()
        .then(() => showToast('Product deleted'))
        .catch(err => showToast('Error: ' + err.message));
}
