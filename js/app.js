const products = [
    {
        id: 1,
        name: 'Ladrillo Pequeño',
        category: 'Ladrillos',
        description: 'Ladrillo artesanal de alta calidad (1896). Disponible en Negro/Rosado.',
        price: 0.45,
        image: 'assets/bricks.png',
        stock: 5000
    },
    {
        id: 2,
        name: 'Ladrillo Grande',
        category: 'Ladrillos',
        description: 'Mayor resistencia estructural (22127). Ideal para fachadas y muros de carga.',
        price: 0.75,
        image: 'assets/bricks.png',
        stock: 3000
    },
    {
        id: 3,
        name: 'Bloque No. 4',
        category: 'Bloques',
        description: 'Bloque de alta resistencia para muros estructurales y cerramientos.',
        price: 1.10,
        image: 'assets/bricks.png',
        stock: 1200
    },
    {
        id: 4,
        name: 'Bloque No. 5',
        category: 'Bloques',
        description: 'Bloque de mayor espesor para máxima estabilidad estructural.',
        price: 1.30,
        image: 'assets/bricks.png',
        stock: 1000
    },
    {
        id: 5,
        name: 'Teja de Barro',
        category: 'Tejas',
        description: 'Tradicional, con excelente aislamiento térmico y durabilidad superior.',
        price: 0.60,
        image: 'assets/tiles.png',
        stock: 4500
    },
    {
        id: 6,
        name: 'Adoquín',
        category: 'Especiales',
        description: 'Para pavimentación resistente al desgaste y alto tráfico vehicular.',
        price: 0.90,
        image: 'assets/stones.png',
        stock: 2500
    },
    {
        id: 7,
        name: 'Regilla',
        category: 'Especiales',
        description: 'Pieza especial para ventilación natural y decoración arquitectónica.',
        price: 1.50,
        image: 'assets/bricks.png',
        stock: 800
    },
    {
        id: 8,
        name: 'Bloquelón',
        category: 'Especiales',
        description: 'Bloque de gran formato para entrepisos y sistemas de losa aligerada.',
        price: 2.50,
        image: 'assets/bricks.png',
        stock: 600
    }
];

let cart = [];

// DOM Elements
const productGrid = document.querySelector('.product-grid');
const cartDrawer = document.querySelector('.cart-drawer');
const cartItemsContainer = document.querySelector('.cart-items');
const cartCount = document.querySelector('.cart-count');
const cartTotalElement = document.getElementById('cart-total');
const closeCartBtn = document.querySelector('.close-cart');
const cartIcon = document.querySelector('.cart-icon');
const filterBtns = document.querySelectorAll('.filter-btn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts(products);
    updateCart();
});

// Render Products
function renderProducts(productsToRender) {
    productGrid.innerHTML = '';
    productsToRender.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <span class="product-category">${product.category}</span>
                <h3 class="product-title">${product.name}</h3>
                <p class="product-desc">${product.description}</p>
                <div class="product-footer">
                    <span class="product-price">$${product.price.toFixed(2)}</span>
                    <button class="add-to-cart" onclick="addToCart(${product.id})">Añadir</button>
                </div>
            </div>
        `;
        productGrid.appendChild(productCard);
    });
}

// Filter logic
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const category = btn.getAttribute('data-category');
        if (category === 'all') {
            renderProducts(products);
        } else {
            const filtered = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
            renderProducts(filtered);
        }
    });
});

// Cart Logic
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const cartItem = cart.find(item => item.id === productId);

    if (cartItem) {
        cartItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
    openCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}

function changeQuantity(productId, delta) {
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        cartItem.quantity += delta;
        if (cartItem.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCart();
        }
    }
}

function updateCart() {
    // Update count
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalCount;

    // Update items
    cartItemsContainer.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                <div class="cart-item-qty">
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <button onclick="removeFromCart(${item.id})" style="border:none; background:none; cursor:pointer; color:red;">&times;</button>
        `;
        cartItemsContainer.appendChild(itemElement);
    });

    cartTotalElement.textContent = `$${total.toFixed(2)}`;
}

// UI Helpers
function openCart() {
    cartDrawer.classList.add('open');
}

function closeCart() {
    cartDrawer.classList.remove('open');
}

cartIcon.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
