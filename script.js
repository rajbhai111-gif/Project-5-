document.addEventListener("DOMContentLoaded", function() {

    // PRODUCT DATA
    const products = [
        {id: 1, name: "Smartphone", price: 12999, image: "📱"},
        {id: 2, name: "Headphones", price: 1499, image: "🎧"},
        {id: 3, name: "Smart Watch", price: 2499, image: "⌚"},
        {id: 4, name: "Laptop", price: 45999, image: "💻"},
        {id: 5, name: "Running Shoes", price: 1999, image: "👟"},
        {id: 6, name: "Backpack", price: 999, image: "🎒"},
        {id: 7, name: "Camera", price: 18999, image: "📷"},
        {id: 8, name: "Sunglasses", price: 799, image: "🕶️"}
    ];

    // GET HTML ELEMENTS
    const productList = document.getElementById("product-list");
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const subtotalElement = document.getElementById("subtotal");
    const deliveryElement = document.getElementById("delivery");
    const totalElement = document.getElementById("total");
    const checkoutButton = document.getElementById("checkout-btn");
    const modal = document.getElementById("checkout-modal");
    const closeButton = document.getElementById("close-modal");

    // CHECK HTML CONNECTION
    if (!productList || !cartItems || !cartCount ||
        !subtotalElement || !deliveryElement ||
        !totalElement || !checkoutButton ||
        !modal || !closeButton) {

        console.error("HTML connection error: Check all element IDs.");
        return;
    }

    // LOAD CART
    let cart = {};

    try {
        cart = JSON.parse(localStorage.getItem("rajCart")) || {};
        if (typeof cart !== "object" ||
            cart === null || Array.isArray(cart)) {
            cart = {};
        }
    } catch(error) {
        cart = {};
    }

    // FORMAT PRICE
    function formatPrice(amount) {
        return amount.toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0
        });
    }

    // DISPLAY PRODUCTS
    function displayProducts() {
        productList.innerHTML = "";

        products.forEach(function(product) {
            const card = document.createElement("div");
            card.className = "product-card";

            const image = document.createElement("div");
            image.className = "product-image";
            image.textContent = product.image;

            const name = document.createElement("h3");
            name.textContent = product.name;

            const price = document.createElement("p");
            price.textContent = formatPrice(product.price);

            const button = document.createElement("button");
            button.textContent = "Add to Cart";

            button.addEventListener("click", function() {
                addToCart(product.id);
            });

            card.appendChild(image);
            card.appendChild(name);
            card.appendChild(price);
            card.appendChild(button);

            productList.appendChild(card);
        });
    }

    // ADD TO CART
    function addToCart(id) {
        cart[id] = (cart[id] || 0) + 1;
        saveCart();
    }

    // CHANGE QUANTITY
    function changeQuantity(id, amount) {
        if (!cart[id]) return;

        cart[id] += amount;

        if (cart[id] <= 0) {
            delete cart[id];
        }

        saveCart();
    }

    // REMOVE ITEM
    function removeItem(id) {
        delete cart[id];
        saveCart();
    }

    // CALCULATE TOTALS
    function calculateTotals() {
        let subtotal = 0;

        Object.keys(cart).forEach(function(id) {
            const product = products.find(function(p) {
                return p.id === Number(id);
            });

            if (product) {
                subtotal += product.price * cart[id];
            }
        });

        const delivery =
            subtotal > 0 && subtotal < 500 ? 40 : 0;

        return {
            subtotal: subtotal,
            delivery: delivery,
            total: subtotal + delivery
        };
    }

    // SAVE CART
    function saveCart() {
        try {
            localStorage.setItem("rajCart", JSON.stringify(cart));
        } catch(error) {
            console.error("Could not save cart:", error);
        }

        renderCart();
    }

    // DISPLAY CART
    function renderCart() {
        let count = 0;

        Object.values(cart).forEach(function(quantity) {
            count += quantity;
        });

        cartCount.textContent = count;
        cartItems.innerHTML = "";

        if (count === 0) {
            cartItems.textContent = "Your cart is empty.";
        } else {
            Object.keys(cart).forEach(function(id) {
                const product = products.find(function(p) {
                    return p.id === Number(id);
                });

                if (!product) return;

                const item = document.createElement("div");
                item.className = "cart-item";

                const info = document.createElement("div");
                const name = document.createElement("strong");
                name.textContent = product.name;

                const price = document.createElement("p");
                price.textContent = formatPrice(
                    product.price * cart[id]
                );

                info.appendChild(name);
                info.appendChild(price);

                const controls = document.createElement("div");
                controls.className = "quantity-controls";

                const minus = document.createElement("button");
                minus.textContent = "-";
                minus.addEventListener("click", function() {
                    changeQuantity(product.id, -1);
                });

                const quantity = document.createElement("span");
                quantity.textContent = cart[id];

                const plus = document.createElement("button");
                plus.textContent = "+";
                plus.addEventListener("click", function() {
                    changeQuantity(product.id, 1);
                });

                controls.appendChild(minus);
                controls.appendChild(quantity);
                controls.appendChild(plus);

                const remove = document.createElement("button");
                remove.textContent = "Remove";
                remove.className = "remove-btn";
                remove.addEventListener("click", function() {
                    removeItem(product.id);
                });

                item.appendChild(info);
                item.appendChild(controls);
                item.appendChild(remove);

                cartItems.appendChild(item);
            });
        }

        const totals = calculateTotals();

        subtotalElement.textContent = formatPrice(totals.subtotal);
        deliveryElement.textContent = formatPrice(totals.delivery);
        totalElement.textContent = formatPrice(totals.total);
    }

    // CHECKOUT
    function checkout() {
        const totals = calculateTotals();

        if (totals.subtotal === 0) {
            alert("Your cart is empty! Add products first.");
            return;
        }

        const details = document.getElementById("checkout-details");
        const checkoutTotal = document.getElementById("checkout-total");

        details.innerHTML = "";

        Object.keys(cart).forEach(function(id) {
            const product = products.find(function(p) {
                return p.id === Number(id);
            });

            if (!product) return;

            const p = document.createElement("p");
            p.textContent = product.name + " x " + cart[id];
            details.appendChild(p);
        });

        checkoutTotal.textContent =
            "Grand Total: " + formatPrice(totals.total);

        modal.showModal();
    }

    checkoutButton.addEventListener("click", checkout);

    closeButton.addEventListener("click", function() {
        modal.close();
    });

    // START APPLICATION
    displayProducts();
    renderCart();

    console.log("Raj Shopping Store is running successfully!");

});
