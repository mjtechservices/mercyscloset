function loadProducts() {
    const grid = document.getElementById('productGrid');
    const spinner = document.getElementById('productSpinner');
    const emptyState = document.getElementById('productEmpty');

    if (spinner) spinner.style.display = 'flex';
    if (emptyState) emptyState.style.display = 'none';

    const trendingRef = firebase.database().ref('trending');
    trendingRef.on('value', (snapshot) => {
        if (spinner) spinner.style.display = 'none';

        const products = [];
        snapshot.forEach((child) => {
            const product = child.val();
            if (product) {
                product.key = child.key;
                products.push(product);
            }
        });

        products.sort((a, b) => {
            const t1 = a.timestamp || 0;
            const t2 = b.timestamp || 0;
            return t2 - t1;
        });

        if (products.length === 0) {
            if (emptyState) emptyState.style.display = 'block';
            if (grid) grid.innerHTML = '';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';

        if (grid) {
            grid.innerHTML = products.map(p => createProductCard(p)).join('');
            attachProductListeners();
        }
    }, (error) => {
        if (spinner) spinner.style.display = 'none';
        if (emptyState) {
            emptyState.style.display = 'block';
            emptyState.textContent = 'Failed to load products';
        }
    });
}

function createProductCard(product) {
    const price = formatPrice(product.price || '0');
    const name = (product.productName || 'Unnamed Product').replace(/'/g, "&apos;").replace(/"/g, '&quot;');
    const imageUrl = product.imageUrl || '';

    return `
        <div class="product-card" data-key="${product.key}">
            <img class="product-image" src="${imageUrl}" alt="${name}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 200 200%22><rect fill=%22%23E0E0E0%22 width=%22200%22 height=%22200%22/><text x=%2250%%22 y=%2250%%22 fill=%22%23757575%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2214%22>No Image</text></svg>'">
            <div class="product-info">
                <div class="product-name">${product.productName || 'Unnamed Product'}</div>
                <div class="product-price">${price}</div>
                <button class="btn-order" onclick="openOrderModal('${name}')">Order Now</button>
            </div>
        </div>
    `;
}

function attachProductListeners() {
}
