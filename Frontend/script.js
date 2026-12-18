"use strict";

// SHOP EASE SHOPPING CART

let cart = [];

try {
    cart = JSON.parse(localStorage.getItem("shopEaseCart")) || [];
} catch (error) {
    cart = [];
}

let currentCategory = "all";

// SAVE CART
function saveCart() {
    localStorage.setItem("shopEaseCart", JSON.stringify(cart));
}

 window.addToCart = function (productId, name, price) {
    console.log("ADD TO CART RECEIVED:", productId, name, price);
    const existing = cart.find(function (item) {
        return Number(item.productId) === Number(productId);
    });

    if (existing) {
        existing.quantity++;
        existing.name = name;
        existing.price = Number(price);
        existing.productId = Number(productId);
    } else {
        cart.push({
            productId: Number(productId),
            name: name,
            price: Number(price),
            quantity: 1
        });
    }

    saveCart();
    updateCart();

    alert(name + " added to cart!");
};
// UPDATE CART
window.updateCart = function () {
    const cartItems = document.getElementById("cart-items");
    const cartCount = document.getElementById("cart-count");
    const cartTotal = document.getElementById("cart-total");

    let count = 0;
    let total = 0;

    cart.forEach(function (item) {
        count += Number(item.quantity) || 0;
        total += (Number(item.price) || 0) * (Number(item.quantity) || 0);
    });

    if (cartCount) {
        cartCount.textContent = count;
    }

    if (cartTotal) {
        cartTotal.textContent =
            "Total: ₹" + total.toLocaleString("en-IN");
    }

    if (!cartItems) return;

    cartItems.replaceChildren();

    if (cart.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "Your cart is empty.";
        cartItems.appendChild(emptyMessage);
        return;
    }

    cart.forEach(function (item, index) {
        const box = document.createElement("div");
        box.className = "cart-item";

        const heading = document.createElement("h3");
        heading.textContent = item.name || "Product";

        const price = document.createElement("p");
        price.textContent =
            "Price: ₹" + (Number(item.price) || 0).toLocaleString("en-IN");

        const quantity = document.createElement("p");
        quantity.textContent = "Quantity: " + item.quantity;

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.onclick = function () {
            window.changeQuantity(index, -1);
        };

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.onclick = function () {
            window.changeQuantity(index, 1);
        };

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.onclick = function () {
            window.removeFromCart(index);
        };

        box.appendChild(heading);
        box.appendChild(price);
        box.appendChild(quantity);
        box.appendChild(minus);
        box.appendChild(plus);
        box.appendChild(remove);

        cartItems.appendChild(box);
    });
};
// CHANGE QUANTITY
window.changeQuantity = function (index, amount) {
    if (!cart[index]) return;

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    updateCart();
};

// REMOVE ITEM
window.removeFromCart = function (index) {
    cart.splice(index, 1);
    saveCart();
    updateCart();
};

// CLEAR CART
window.clearCart = function () {
    cart = [];
    saveCart();
    updateCart();
};

// SHOW OR HIDE CART
window.toggleCart = function () {
    const section = document.getElementById("cart-section");

    if (!section) return;

    if (section.style.display === "block") {
        section.style.display = "none";
    } else {
        section.style.display = "block";
        section.scrollIntoView({ behavior: "smooth" });
    }
};

// CATEGORY FILTER
window.filterByCategory = function (category) {
    currentCategory = category.toLowerCase();
    window.searchProducts();
};

// SEARCH PRODUCTS
window.searchProducts = function () {
    const input = document.getElementById("searchInput");

    const searchText = input
        ? input.value.trim().toLowerCase()
        : "";

    const products = document.querySelectorAll(".product-card");

    products.forEach(function (product) {
        const heading = product.querySelector("h3");

        const name = heading
            ? heading.textContent.toLowerCase()
            : "";

        const category = (
            product.getAttribute("data-category") || ""
        ).trim().toLowerCase();

        // Match database categories with category buttons.
        const categoryMap = {
            "electronics": "laptop",
            "footwear": "shoes",
            "mobile": "mobile"
        };

        const normalizedCategory =
            categoryMap[category] || category;

        const matchesName = name.includes(searchText);

        const matchesCategory =
            currentCategory === "all" ||
            normalizedCategory === currentCategory;

        product.style.display =
            matchesName && matchesCategory ? "" : "none";
    });
};

// SHOW CHECKOUT
window.showCheckout = function () {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const checkout = document.getElementById("checkout-section");

    let total = 0;

    cart.forEach(function (item) {
        total += item.price * item.quantity;
    });

    document.getElementById("checkout-total").textContent =
        "Order Total: ₹" + total.toLocaleString("en-IN");

    checkout.style.display = "block";
    checkout.scrollIntoView({ behavior: "smooth" });
};

// DISPLAY MY ORDERS FROM SQL SERVER
async function displayOrders() {
    const ordersList = document.getElementById("orders-list");

    if (!ordersList) return;

    ordersList.textContent = "Loading orders...";

    const token = localStorage.getItem("shopEaseToken");

    if (!token) {
        ordersList.textContent = "Please login to view your orders.";
        return;
    }

    try {
        const response = await fetch("https://localhost:7201/api/Order", {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (response.status === 401) {
            ordersList.textContent = "Your session has expired. Please login again.";
            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load orders.");
        }

        const orders = await response.json();

        ordersList.replaceChildren();

        if (orders.length === 0) {
            ordersList.textContent = "No orders placed yet.";
            return;
        }

        orders.forEach(function (order) {
            const card = document.createElement("div");
            card.className = "order-card";

            const heading = document.createElement("h3");
            heading.textContent = "Order ID: " + order.id;

            const date = document.createElement("p");
            date.textContent =
                "Date: " + new Date(order.orderDate).toLocaleString("en-IN");

            const customer = document.createElement("p");
            customer.textContent = "Customer: " + order.customerName;

            const items = document.createElement("p");

            const itemDetails = (order.items || []).map(function (item) {
                return item.productName + " x " + item.quantity;
            }).join(", ");

            items.textContent = "Products: " + itemDetails;

            const total = document.createElement("p");
            total.textContent =
                "Total: ₹" + Number(order.total).toLocaleString("en-IN");

            const status = document.createElement("p");
            status.className = "order-status";
            status.textContent = "Status: " + order.status;

            card.appendChild(heading);
            card.appendChild(date);
            card.appendChild(customer);
            card.appendChild(items);
            card.appendChild(total);
            card.appendChild(status);

            ordersList.appendChild(card);
        });

    } catch (error) {
        console.error("Order History Error:", error);
        ordersList.textContent =
            "Unable to load orders. Please check the API connection.";
    }
}

// PLACE ORDER WITH COUPON DISCOUNT
document.getElementById("checkout-form").addEventListener(
    "submit",
    async function (event) {
        event.preventDefault();

        const customerName = document.getElementById("customerName").value.trim();

        if (!customerName) {
            alert("Please enter your name.");
            return;
        }

        if (cart.length === 0) {
            alert("Your cart is empty.");
            return;
        }

        // Check that every cart item has a database Product ID.
        if (cart.some(item => !item.productId)) {
            alert("Please clear your old cart and add the products again.");
            return;
        }

        // Prepare order data for the ASP.NET Core API.
        const orderData = {
            customerName: customerName,
            couponCode: appliedCoupon ? appliedCoupon.code : "",
            items: cart.map(function (item) {
                return {
                   productId: Number(item.productId),
                    quantity: item.quantity
                };
            })
        };

        try {
            const response = await fetch(ORDER_API_URL, {
                method: "POST",
               headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + localStorage.getItem("shopEaseToken")
},
                body: JSON.stringify(orderData)
            });

            if (!response.ok) {
                const errorMessage = await response.text();
                throw new Error(errorMessage);
            }

            const savedOrder = await response.json();

            // Clear the cart after successful order creation.
            cart = [];
            saveCart();
            updateCart();

            document.getElementById("checkout-form").reset();

            appliedCoupon = null;

            const message = document.getElementById("order-message");

            if (message) {
                message.textContent =
                    "Order #" + savedOrder.id + " placed successfully! Total: ₹" +
                    Number(savedOrder.total).toLocaleString("en-IN");
            }

            alert("Your order has been saved to SQL Server!");

            // Refresh products to show updated stock.
            await loadProducts();

        } catch (error) {
            console.error("Order Error:", error);
            alert("Unable to place order: " + error.message);
        }
    }
);

// INITIALIZE PAGE
document.addEventListener("DOMContentLoaded", function () {
    updateCart();
    displayOrders();
});
// ADMIN PANEL - LOAD ORDERS FROM SQL SERVER

async function displayAdminOrders() {
    const adminOrders = document.getElementById("admin-orders");

    if (!adminOrders) return;

    adminOrders.textContent = "Loading orders...";

    try {
       const token = localStorage.getItem("shopEaseToken");

const response = await fetch("https://localhost:7201/api/Order/admin", {
    headers: {
        "Authorization": "Bearer " + token
    }
});

        if (!response.ok) {
            throw new Error("Unable to load orders.");
        }

        const orders = await response.json();

        adminOrders.replaceChildren();

        let revenue = 0;

        orders.forEach(function (order) {
            revenue += Number(order.total) || 0;

            const card = document.createElement("div");
            card.className = "admin-order-card";

            const heading = document.createElement("h3");
            heading.textContent = "Order ID: " + order.id;

            const customer = document.createElement("p");
            customer.textContent = "Customer: " + order.customerName;

            const date = document.createElement("p");
            date.textContent =
                "Date: " + new Date(order.orderDate).toLocaleString("en-IN");

            const items = document.createElement("p");

            const itemDetails = (order.items || []).map(function (item) {
                return item.productName + " x " + item.quantity;
            }).join(", ");

            items.textContent = "Products: " + itemDetails;

            const total = document.createElement("p");
            total.textContent =
                "Total: ₹" + Number(order.total).toLocaleString("en-IN");

            const status = document.createElement("p");
            status.textContent = "Status: " + order.status;

            const statusSelect = document.createElement("select");

            ["Order Placed", "Processing", "Shipped", "Delivered", "Cancelled"]
                .forEach(function (value) {
                    const option = document.createElement("option");
                    option.value = value;
                    option.textContent = value;

                    if (value === order.status) {
                        option.selected = true;
                    }

                    statusSelect.appendChild(option);
                });

            statusSelect.addEventListener("change", async function () {
                try {
                    const updateResponse = await fetch(
                        "https://localhost:7201/api/Order/" +
                        order.id + "/status",
                        {
                            method: "PUT",
                           headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + localStorage.getItem("shopEaseToken")
},
                            body: JSON.stringify({
                                status: statusSelect.value
                            })
                        }
                    );

                    if (!updateResponse.ok) {
                        throw new Error("Status update failed.");
                    }

                    alert("Order status updated successfully!");

                    displayAdminOrders();
                    displayOrders();

                } catch (error) {
                    console.error("Status Update Error:", error);
                    alert("Unable to update order status.");
                }
            });

            card.appendChild(heading);
            card.appendChild(customer);
            card.appendChild(date);
            card.appendChild(items);
            card.appendChild(total);
            card.appendChild(status);
            card.appendChild(statusSelect);

            adminOrders.appendChild(card);
        });

        document.getElementById("admin-total-orders").textContent =
            orders.length;

        document.getElementById("admin-total-revenue").textContent =
            "₹" + revenue.toLocaleString("en-IN");

        if (orders.length === 0) {
            adminOrders.textContent = "No orders available.";
        }
        } catch (error) {
        console.error("Admin Orders Error:", error);
        adminOrders.textContent = "Unable to load orders from SQL Server.";
    }
}

// LOAD ADMIN PANEL
document.addEventListener("DOMContentLoaded", function () {
    displayAdminOrders();
});
// PRODUCT MANAGEMENT
// ASP.NET CORE PRODUCT API

const API_BASE_URL = "https://localhost:7201/api/Product";
const ORDER_API_URL = "https://localhost:7201/api/Order";

const defaultProducts = [
    {
        id: 1,
        name: "Smartphone",
        price: 15999,
        category: "mobile",
        image: "📱"
    },
    {
        id: 2,
        name: "Laptop",
        price: 45999,
        category: "laptop",
        image: "💻"
    },
    {
        id: 3,
        name: "Running Shoes",
        price: 2499,
        category: "shoes",
        image: "👟"
    },
    {
        id: 4,
        name: "Smart Watch",
        price: 3999,
        category: "watch",
        image: "⌚"
    }
];

let products = [];

// LOAD PRODUCTS FROM SQL SERVER THROUGH THE API
async function loadProducts() {
    const container = document.getElementById("product-container");

    if (container) {
        container.textContent = "Loading products...";
    }

    try {
        const response = await fetch(API_BASE_URL);

        if (!response.ok) {
            throw new Error("Unable to load products. Status: " + response.status);
        }

        products = await response.json();

        displayProducts();
        displayAdminProducts();

    } catch (error) {
        console.error("Product API Error:", error);

        if (container) {
            container.textContent =
                "Unable to load products. Please check that the API is running.";
        }
    }
}

// // DISPLAY PRODUCTS ON CUSTOMER WEBSITE
// DISPLAY PRODUCTS ON CUSTOMER WEBSITE
function displayProducts() {
    const container = document.getElementById("product-container");

    if (!container) return;

    container.replaceChildren();

    products.forEach(function (product) {
        const card = document.createElement("div");
        card.className = "product-card";
        card.setAttribute("data-category", product.category);

        card.addEventListener("click", function () {
            window.showProductDetails(product.id);
        });

        const image = document.createElement("div");
        image.className = "product-image";
        image.textContent = product.image;

        const heading = document.createElement("h3");
        heading.textContent = product.name;

        const price = document.createElement("p");
        price.textContent =
            "₹" + Number(product.price).toLocaleString("en-IN");

        const button = document.createElement("button");
        button.textContent = "Add to Cart";

        button.addEventListener("click", function (event) {
            event.stopPropagation();
           window.addToCart(product.id, product.name, Number(product.price));
        });

        const wishlistButton = document.createElement("button");
        wishlistButton.textContent = "❤️ Wishlist";

        wishlistButton.addEventListener("click", function (event) {
            event.stopPropagation();
            window.addToWishlist(product.id);
        });

        card.appendChild(image);
        card.appendChild(heading);
        card.appendChild(price);
        card.appendChild(button);
        card.appendChild(wishlistButton);

        container.appendChild(card);
    });

    window.searchProducts();
}



// DISPLAY PRODUCTS IN ADMIN PANEL
function displayAdminProducts() {
    const container = document.getElementById("admin-products");

    if (!container) return;

    container.replaceChildren();

    if (products.length === 0) {
        container.textContent = "No products available.";
        return;
    }

    products.forEach(function (product) {
        const card = document.createElement("div");
        card.className = "admin-product-card";

        const heading = document.createElement("h3");
        heading.textContent = product.image + " " + product.name;

        const price = document.createElement("p");
        price.textContent =
            "Price: ₹" + Number(product.price).toLocaleString("en-IN");

        const category = document.createElement("p");
        category.textContent = "Category: " + product.category;

        // EDIT PRODUCT
        const editButton = document.createElement("button");
        editButton.textContent = "Edit Product";

        editButton.onclick = async function () {
            const newName = prompt("Enter product name:", product.name);
            if (newName === null) return;

            const newPrice = prompt("Enter product price:", product.price);
            if (newPrice === null) return;

            const newImage = prompt("Enter product emoji:", product.image);
            if (newImage === null) return;

            const name = newName.trim();
            const priceValue = Number(newPrice);

            if (!name || !Number.isFinite(priceValue) || priceValue <= 0) {
                alert("Enter a valid product name and price.");
                return;
            }

            const updatedProduct = {
                id: product.id,
                name: name,
                description: product.description || "",
                price: priceValue,
                category: product.category,
                image: newImage.trim() || product.image,
                stock: product.stock,
                isActive: product.isActive
            };

            try {
                const response = await fetch(
                    API_BASE_URL + "/" + product.id,
                    {
                        method: "PUT",
                       headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + localStorage.getItem("shopEaseToken")
},
                        body: JSON.stringify(updatedProduct)
                    }
                );

                if (!response.ok) {
                    throw new Error("Update failed. Status: " + response.status);
                }

                await loadProducts();
                alert("Product updated successfully!");

            } catch (error) {
                console.error("Update Error:", error);
                alert("Unable to update product. Check the API.");
            }
        };

        // DELETE PRODUCT
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Product";

        deleteButton.onclick = async function () {
            if (!confirm("Are you sure you want to delete this product?")) {
                return;
            }

            try {
                const response = await fetch(
                    API_BASE_URL + "/" + product.id,
                    {
    method: "DELETE",
    headers: {
        "Authorization": "Bearer " + localStorage.getItem("shopEaseToken")
    }
}
                );

                if (!response.ok) {
                    throw new Error("Delete failed. Status: " + response.status);
                }

                await loadProducts();
                alert("Product deleted successfully!");

            } catch (error) {
                console.error("Delete Error:", error);
                alert("Unable to delete product. Check the API.");
            }
        };

        card.appendChild(heading);
        card.appendChild(price);
        card.appendChild(category);
        card.appendChild(editButton);
        card.appendChild(deleteButton);

        container.appendChild(card);
    });
}


// ADD NEW PRODUCT
document.getElementById("product-form").addEventListener(
    "submit",
    async function (event) {
        event.preventDefault();

        const name = document.getElementById("product-name").value.trim();
        const price = Number(document.getElementById("product-price").value);
        const category = document.getElementById("product-category").value;
        const image = document.getElementById("product-image").value.trim();

        if (!name || !Number.isFinite(price) || price <= 0 ||
            !category || !image) {
            alert("Please enter valid product details.");
            return;
        }

        const newProduct = {
            name: name,
            description: "",
            price: price,
            category: category,
            image: image,
            stock: 10,
            isActive: true
        };

        try {
            const response = await fetch(API_BASE_URL, {
                method: "POST",
               headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + localStorage.getItem("shopEaseToken")
},
                body: JSON.stringify(newProduct)
            });

            if (!response.ok) {
                throw new Error("Add failed. Status: " + response.status);
            }

            await loadProducts();

            document.getElementById("product-form").reset();

            alert("New product saved to SQL Server successfully!");

        } catch (error) {
            console.error("Add Product Error:", error);
            alert("Unable to add product. Check the API.");
        }
    }
);
  
// INITIALIZE PRODUCT MANAGEMENT
document.addEventListener("DOMContentLoaded", function () {
    loadProducts();
});
// CUSTOMER REGISTRATION AND LOGIN

function getRegisteredUsers() {
    try {
        return JSON.parse(localStorage.getItem("shopEaseUsers")) || [];
    } catch (error) {
        return [];
    }
}

// UPDATE ACCOUNT AND PROFILE DISPLAY
function updateAccountDisplay() {
    const status = document.getElementById("account-status");
    const logoutButton = document.getElementById("logout-button");
    const profileSection = document.getElementById("profile-section");

    let currentUser = null;

    try {
        currentUser = JSON.parse(
            localStorage.getItem("shopEaseCurrentUser") || "null"
        );
    } catch (error) {
        currentUser = null;
    }

    if (currentUser) {
        status.textContent = "Welcome, " + currentUser.name;
        logoutButton.style.display = "inline-block";

        profileSection.style.display = "block";

        document.getElementById("profile-name").value =
            currentUser.name || "";

        document.getElementById("profile-email").value =
            currentUser.email || "";

        document.getElementById("profile-phone").value =
            currentUser.phone || "";
    } else {
        status.textContent = "Guest";
        logoutButton.style.display = "none";
        profileSection.style.display = "none";
    }
}

// CUSTOMER REGISTRATION - ASP.NET CORE IDENTITY

document.getElementById("register-form").addEventListener(
    "submit",
    async function (event) {
        event.preventDefault();

        const name = document.getElementById("register-name")
            .value.trim();

        const email = document.getElementById("register-email")
            .value.trim().toLowerCase();

        const password = document.getElementById("register-password")
            .value;

        const message = document.getElementById("account-message");

        try {
            const response = await fetch(
                "https://localhost:7201/api/Auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                message.textContent = Array.isArray(data)
                    ? data.join(", ")
                    : typeof data === "string"
                        ? data
                        : "Registration failed.";

                return;
            }

            message.textContent =
                "Registration successful! You can now login.";

            document.getElementById("register-form").reset();
        

        } catch (error) {
            console.error("Registration Error:", error);

            message.textContent =
                "Unable to connect to the server. Please try again.";
        }
    }
);

// CUSTOMER AND ADMIN LOGIN - ASP.NET CORE IDENTITY

document.getElementById("login-form").addEventListener(
    "submit",
    async function (event) {
        event.preventDefault();

        const email = document.getElementById("login-email")
            .value.trim().toLowerCase();

        const password =
            document.getElementById("login-password").value;

        const message =
            document.getElementById("account-message");

        const loginButton = document.querySelector(
            '#login-form button[type="submit"], #login-form button:not([type])'
        );

        try {
            if (loginButton) {
                loginButton.disabled = true;
            }

            message.textContent = "Logging in...";

            const response = await fetch(
                "https://localhost:7201/api/Auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            // Read the response as text first.
            const responseText = await response.text();

            // Convert JSON responses into JavaScript objects.
            let data = {};

            try {
                data = JSON.parse(responseText);
            } catch (error) {
                data = responseText;
            }

            // Display the actual error returned by the API.
            if (!response.ok) {
                message.textContent =
                    typeof data === "string"
                        ? data
                        : data.message || data.title ||
                          "Login failed. Please try again.";

                return;
            }

            const roles = data.roles || [];
            const isAdmin = roles.includes("Admin");

            localStorage.setItem("shopEaseToken", data.token);

            localStorage.setItem(
                "shopEaseCurrentUser",
                JSON.stringify({
                    name: email,
                    email: data.email,
                    role: isAdmin ? "Admin" : "Customer"
                })
            );

            message.textContent = isAdmin
                ? "Admin login successful!"
                : "Customer login successful!";

            document.getElementById("login-form").reset();

            updateAccountDisplay();

            const adminPanel =
                document.getElementById("admin-panel");

            if (adminPanel) {
                adminPanel.style.display =
                    isAdmin ? "block" : "none";
            }

            if (isAdmin) {
                displayAdminOrders();
                displayAdminProducts();
                loadAdminCoupons();
            }

        } catch (error) {
            console.error("Login Error:", error);

            message.textContent =
                "Unable to connect to the server. Please try again.";

        } finally {
            // Always make the login button clickable again.
            if (loginButton) {
                loginButton.disabled = false;
            }
        }
    }
);
// CUSTOMER LOGOUT
document.getElementById("logout-button").addEventListener(
    "click",
    function () {
        localStorage.removeItem("shopEaseCurrentUser");

        document.getElementById("account-message").textContent =
            "You have logged out successfully.";

        updateAccountDisplay();
    }
);

// LOAD ACCOUNT STATUS
document.addEventListener("DOMContentLoaded", function () {
    updateAccountDisplay();
});
// UPDATE CUSTOMER PROFILE

document.getElementById("profile-form").addEventListener(
    "submit",
    function (event) {
        event.preventDefault();

        let currentUser = JSON.parse(
            localStorage.getItem("shopEaseCurrentUser") || "null"
        );

        if (!currentUser) {
            alert("Please login first.");
            return;
        }

        const name = document.getElementById("profile-name").value.trim();
        const email = document.getElementById("profile-email").value.trim().toLowerCase();
        const phone = document.getElementById("profile-phone").value.trim();

        if (!name || !email) {
            alert("Please enter your name and email.");
            return;
        }

        let users = getRegisteredUsers();

        const duplicate = users.find(function (user) {
            return user.email === email && user.email !== currentUser.email;
        });

        if (duplicate) {
            document.getElementById("profile-message").textContent =
                "This email is already registered.";

            return;
        }

        const userIndex = users.findIndex(function (user) {
            return user.email === currentUser.email;
        });

        if (userIndex === -1) {
            alert("Customer account not found. Please register again.");
            return;
        }

        users[userIndex].name = name;
        users[userIndex].email = email;
        users[userIndex].phone = phone;

        currentUser = {
            name: name,
            email: email,
            phone: phone
        };

        localStorage.setItem("shopEaseUsers", JSON.stringify(users));

        localStorage.setItem(
            "shopEaseCurrentUser",
            JSON.stringify(currentUser)
        );

        document.getElementById("profile-message").textContent =
            "Profile updated successfully!";

        updateAccountDisplay();
    }
);
// SHOW PRODUCT DETAILS
window.showProductDetails = function (productId) {
    const product = products.find(function (item) {
        return item.id === productId;
    });

    if (!product) return;
    currentReviewProductId = productId;
displayReviews();
displayRelatedProducts(product);
    currentReviewProductId = productId;
displayReviews();

    document.getElementById("details-image").textContent =
        product.image;

    document.getElementById("details-name").textContent =
        product.name;

    document.getElementById("details-price").textContent =
        "₹" + Number(product.price).toLocaleString("en-IN");

    document.getElementById("details-category").textContent =
        "Category: " + product.category;

    let description = product.description;

    if (!description) {
        description = product.name +
            " is a great choice in our " +
            product.category +
            " collection. Shop now at ShopEase.";
    }

    document.getElementById("details-description").textContent =
        description;

    const addButton = document.getElementById("details-add-button");

    addButton.onclick = function () {
      window.addToCart(product.id, product.name, Number(product.price));
    };

    document.getElementById("product-details").style.display = "block";

    document.getElementById("product-details").scrollIntoView({
        behavior: "smooth"
    });
};

// CLOSE PRODUCT DETAILS
window.closeProductDetails = function () {
    document.getElementById("product-details").style.display = "none";

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
};
// SHOP EASE WISHLIST

let wishlist = [];

try {
    wishlist = JSON.parse(
        localStorage.getItem("shopEaseWishlist")
    ) || [];
} catch (error) {
    wishlist = [];
}

// SAVE WISHLIST
function saveWishlist() {
    localStorage.setItem(
        "shopEaseWishlist",
        JSON.stringify(wishlist)
    );
}

// ADD PRODUCT TO WISHLIST
window.addToWishlist = function (productId) {
    const product = products.find(function (item) {
        return item.id === productId;
    });

    if (!product) return;

    const alreadyExists = wishlist.some(function (item) {
        return item.id === productId;
    });

    if (alreadyExists) {
        alert("This product is already in your wishlist!");
        return;
    }

    wishlist.push(product);

    saveWishlist();
    displayWishlist();

    alert(product.name + " added to your wishlist!");
};

// DISPLAY WISHLIST
function displayWishlist() {
    const container = document.getElementById("wishlist-products");

    if (!container) return;

    container.replaceChildren();

    if (wishlist.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Your wishlist is empty.";
        container.appendChild(message);
        return;
    }

    wishlist.forEach(function (product, index) {
        const card = document.createElement("div");
        card.className = "wishlist-card";

        const image = document.createElement("div");
        image.className = "product-image";
        image.textContent = product.image;

        const heading = document.createElement("h3");
        heading.textContent = product.name;

        const price = document.createElement("p");
        price.textContent =
            "₹" + Number(product.price).toLocaleString("en-IN");

        const cartButton = document.createElement("button");
        cartButton.textContent = "Add to Cart";

        cartButton.onclick = function () {
          window.addToCart(product.id, product.name, Number(product.price));;
        };

        const removeButton = document.createElement("button");
        removeButton.className = "remove-wishlist";
        removeButton.textContent = "Remove";

        removeButton.onclick = function () {
            wishlist.splice(index, 1);
            saveWishlist();
            displayWishlist();
        };

        card.appendChild(image);
        card.appendChild(heading);
        card.appendChild(price);
        card.appendChild(cartButton);
        card.appendChild(removeButton);

        container.appendChild(card);
    });
}

// LOAD WISHLIST
document.addEventListener("DOMContentLoaded", function () {
    displayWishlist();
});
// COUPON AND DISCOUNT SYSTEM

let coupons = [];

try {
    const savedCoupons = localStorage.getItem("shopEaseCoupons");

    coupons = savedCoupons
        ? JSON.parse(savedCoupons)
        : [
            { id: 1, code: "SAVE10", type: "percentage", value: 10 },
            { id: 2, code: "SAVE500", type: "fixed", value: 500 }
        ];

    if (!Array.isArray(coupons)) {
        coupons = [];
    }
} catch (error) {
    coupons = [
        { id: 1, code: "SAVE10", type: "percentage", value: 10 },
        { id: 2, code: "SAVE500", type: "fixed", value: 500 }
    ];
}

if (!localStorage.getItem("shopEaseCoupons")) {
    localStorage.setItem("shopEaseCoupons", JSON.stringify(coupons));
}

let appliedCoupon = null;

function saveCoupons() {
    localStorage.setItem("shopEaseCoupons", JSON.stringify(coupons));
}

function getCouponDiscount(subtotal) {
    if (!appliedCoupon) {
        return 0;
    }

    let discount = 0;

    if (appliedCoupon.type === "percentage") {
        discount = subtotal * appliedCoupon.value / 100;
    } else {
        discount = appliedCoupon.value;
    }

    return Math.min(subtotal, discount);
}

function updateCheckoutSummary() {
    const subtotal = cart.reduce(function (sum, item) {
        return sum + item.price * item.quantity;
    }, 0);

    const discount = getCouponDiscount(subtotal);
    const total = subtotal - discount;

    document.getElementById("checkout-discount").textContent =
        "Discount: ₹" + discount.toLocaleString("en-IN");

    document.getElementById("checkout-total").textContent =
        "Order Total: ₹" + total.toLocaleString("en-IN");
}

// APPLY COUPON - VALIDATE USING SQL SERVER

document.getElementById("apply-coupon").addEventListener(
    "click",
    async function () {

        const enteredCode = document.getElementById("coupon-code")
            .value.trim().toUpperCase();

        const message = document.getElementById("coupon-message");

        const subtotal = cart.reduce(function (sum, item) {
            return sum + item.price * item.quantity;
        }, 0);

        if (!enteredCode) {
            message.textContent = "Please enter a coupon code.";
            return;
        }

        if (subtotal <= 0) {
            message.textContent = "Add products to your cart first.";
            return;
        }

        try {
            const response = await fetch(
                "https://localhost:7201/api/Coupon"
            );

            if (!response.ok) {
                throw new Error("Unable to validate coupon.");
            }

            const couponsFromDatabase = await response.json();

            const coupon = couponsFromDatabase.find(function (item) {
                return item.code.toUpperCase() === enteredCode
                    && item.isActive === true;
            });

            if (!coupon) {
                appliedCoupon = null;
                message.textContent = "Invalid or inactive coupon code.";
                updateCheckoutSummary();
                return;
            }

            // Convert database coupon to existing frontend format.
            appliedCoupon = {
                id: coupon.id,
                code: coupon.code,
                type: coupon.discountType,
                value: coupon.discountValue
            };

            message.textContent =
                "Coupon " + coupon.code + " applied successfully!";

            updateCheckoutSummary();

        } catch (error) {
            console.error("Coupon Validation Error:", error);
            message.textContent =
                "Unable to validate coupon. Please try again.";
        }
    }
);

// SHOW CHECKOUT WITH DISCOUNT SUMMARY
window.showCheckout = function () {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    updateCheckoutSummary();

    const checkout = document.getElementById("checkout-section");
    checkout.style.display = "block";
    checkout.scrollIntoView({ behavior: "smooth" });
};

// ADMIN: DISPLAY COUPONS
function displayAdminCoupons() {
    const container = document.getElementById("admin-coupons");

    if (!container) {
        return;
    }

    container.replaceChildren();

    if (coupons.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No coupons available.";
        container.appendChild(message);
        return;
    }

    coupons.forEach(function (coupon) {
        const card = document.createElement("div");
        card.className = "admin-card";

        const details = document.createElement("p");
        details.textContent = coupon.code + " - " +
            (coupon.type === "percentage"
                ? coupon.value + "% off"
                : "₹" + coupon.value + " off");

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete Coupon";
        deleteButton.addEventListener("click", function () {
            coupons = coupons.filter(function (item) {
                return item.id !== coupon.id;
            });

            if (appliedCoupon && appliedCoupon.id === coupon.id) {
                appliedCoupon = null;
                document.getElementById("coupon-message").textContent =
                    "The applied coupon was deleted.";
                updateCheckoutSummary();
            }

            saveCoupons();
            displayAdminCoupons();
        });

        card.appendChild(details);
        card.appendChild(deleteButton);
        container.appendChild(card);
    });
}

// ADMIN: ADD NEW COUPON - SQL SERVER API

document.getElementById("coupon-form").addEventListener(
    "submit",
    async function (event) {
        event.preventDefault();

        const code = document.getElementById("new-coupon-code")
            .value.trim().toUpperCase();

        const type = document.getElementById("new-coupon-type").value;

        const value = Number(
            document.getElementById("new-coupon-value").value
        );

        if (!code || !Number.isFinite(value) || value <= 0) {
            alert("Enter a valid coupon code and discount value.");
            return;
        }

        if (type === "percentage" && value > 100) {
            alert("Percentage discount cannot exceed 100%.");
            return;
        }

        const token = localStorage.getItem("shopEaseToken");

        if (!token) {
            alert("Please login as Admin.");
            return;
        }

        try {
            const response = await fetch(
                "https://localhost:7201/api/Coupon",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + token
                    },
                    body: JSON.stringify({
                        code: code,
                        discountType: type,
                        discountValue: value,
                        isActive: true
                    })
                }
            );

            if (!response.ok) {
                const error = await response.text();
                throw new Error(error);
            }

            document.getElementById("coupon-form").reset();

            await loadAdminCoupons();

            alert("Coupon added successfully!");

        } catch (error) {
            console.error("Add Coupon Error:", error);
            alert("Unable to add coupon: " + error.message);
        }
    }
);
// INITIALIZE COUPONS
displayAdminCoupons();
// PRODUCT RATINGS AND CUSTOMER REVIEWS

let currentReviewProductId = null;

let productReviews = [];

try {
    productReviews = JSON.parse(
        localStorage.getItem("shopEaseReviews")
    ) || [];

    if (!Array.isArray(productReviews)) {
        productReviews = [];
    }
} catch (error) {
    productReviews = [];
}

function saveReviews() {
    localStorage.setItem(
        "shopEaseReviews",
        JSON.stringify(productReviews)
    );
}

// DISPLAY REVIEWS FOR SELECTED PRODUCT
function displayReviews() {
    const reviewsList = document.getElementById("reviews-list");
    const averageRating = document.getElementById("average-rating");

    if (!reviewsList || !averageRating) return;

    reviewsList.replaceChildren();

    const reviews = productReviews.filter(function (review) {
        return String(review.productId) === String(currentReviewProductId);
    });

    if (reviews.length === 0) {
        averageRating.textContent = "No ratings yet";

        const message = document.createElement("p");
        message.textContent = "No reviews yet.";
        reviewsList.appendChild(message);
        return;
    }

    const totalRating = reviews.reduce(function (sum, review) {
        return sum + Number(review.rating);
    }, 0);

    const average = totalRating / reviews.length;

    averageRating.textContent =
        "Average Rating: " + average.toFixed(1) +
        " / 5 (" + reviews.length + " reviews)";

    reviews.forEach(function (review) {
        const card = document.createElement("div");
        card.className = "review-card";

        const customer = document.createElement("h4");
        customer.textContent = review.customer;

        const stars = document.createElement("p");
        stars.textContent = "★".repeat(Number(review.rating)) +
            "☆".repeat(5 - Number(review.rating));

        const comment = document.createElement("p");
        comment.textContent = review.comment;

        const date = document.createElement("small");
        date.textContent = review.date;

        card.appendChild(customer);
        card.appendChild(stars);
        card.appendChild(comment);
        card.appendChild(date);

        reviewsList.appendChild(card);
    });
}

// SUBMIT A REVIEW
document.getElementById("review-form").addEventListener(
    "submit",
    function (event) {
        event.preventDefault();

        if (currentReviewProductId === null) {
            document.getElementById("review-message").textContent =
                "Please open a product first.";
            return;
        }

        const rating = Number(
            document.getElementById("review-rating").value
        );

        const comment = document.getElementById("review-text").value.trim();

        if (rating < 1 || rating > 5 || !comment) {
            document.getElementById("review-message").textContent =
                "Please select a rating and write a review.";
            return;
        }

        let currentUser = null;

        try {
            currentUser = JSON.parse(
                localStorage.getItem("shopEaseCurrentUser")
            );
        } catch (error) {
            currentUser = null;
        }

        const review = {
            id: Date.now(),
            productId: currentReviewProductId,
            customer: currentUser && currentUser.name
                ? currentUser.name
                : "Guest",
            rating: rating,
            comment: comment,
            date: new Date().toLocaleDateString("en-IN")
        };

        productReviews.push(review);
        saveReviews();

        displayReviews();

        document.getElementById("review-form").reset();

        document.getElementById("review-message").textContent =
            "Thank you! Your review has been submitted.";
    }
);
// PRODUCT SORTING

document.getElementById("sort-products").addEventListener("change", function () {
    const sortOption = this.value;

    if (sortOption === "price-low") {
        products.sort(function (a, b) {
            return Number(a.price) - Number(b.price);
        });
    } else if (sortOption === "price-high") {
        products.sort(function (a, b) {
            return Number(b.price) - Number(a.price);
        });
    } else if (sortOption === "newest") {
        products.sort(function (a, b) {
            return Number(b.id) - Number(a.id);
        });
    } else {
        products.sort(function (a, b) {
            return Number(a.id) - Number(b.id);
        });
    }

    displayProducts();
    displayAdminProducts();
});
// RELATED PRODUCTS

function displayRelatedProducts(currentProduct) {
    const container = document.getElementById("related-products-container");

    if (!container || !currentProduct) return;

    container.replaceChildren();

    const related = products.filter(function (product) {
        return product.category === currentProduct.category &&
               String(product.id) !== String(currentProduct.id);
    });

    if (related.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No related products available.";
        container.appendChild(message);
        return;
    }

    related.forEach(function (product) {
        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("div");
        image.className = "product-image";
        image.textContent = product.image;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = "₹" + Number(product.price).toLocaleString("en-IN");

        const viewButton = document.createElement("button");
        viewButton.type = "button";
        viewButton.textContent = "View Product";

        viewButton.addEventListener("click", function () {
            window.showProductDetails(product.id);
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        card.appendChild(image);
        card.appendChild(name);
        card.appendChild(price);
        card.appendChild(viewButton);

        container.appendChild(card);
    });
}
// PROTECT ADMIN DASHBOARD

document.addEventListener("DOMContentLoaded", function () {
    const adminPanel = document.getElementById("admin-panel");

    if (!adminPanel) return;

    const currentUser = JSON.parse(
        localStorage.getItem("shopEaseCurrentUser") || "null"
    );

    if (currentUser && currentUser.role === "Admin") {
        adminPanel.style.display = "block";
        displayAdminOrders();
        displayAdminProducts();
    } else {
        adminPanel.style.display = "none";
    }
});
// LOAD AND MANAGE ADMIN COUPONS FROM SQL SERVER

async function loadAdminCoupons() {
    const container = document.getElementById("admin-coupons");

    if (!container) return;

    container.textContent = "Loading coupons...";

    const token = localStorage.getItem("shopEaseToken");

    try {
        const response = await fetch(
            "https://localhost:7201/api/Coupon"
        );

        if (!response.ok) {
            throw new Error("Unable to load coupons.");
        }

        const coupons = await response.json();

        container.replaceChildren();

        if (coupons.length === 0) {
            container.textContent = "No coupons available.";
            return;
        }

        coupons.forEach(function (coupon) {
            const card = document.createElement("div");
            card.className = "coupon-card";

            const details = document.createElement("p");

            details.textContent =
                coupon.code + " - " +
                coupon.discountType + " - " +
                coupon.discountValue +
                (coupon.discountType === "percentage" ? "%" : " ₹") +
                " - " +
                (coupon.isActive ? "Active" : "Inactive");

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";

            editButton.addEventListener("click", async function () {
                const newCode = prompt("Enter coupon code:", coupon.code);

                if (newCode === null) return;

                const newType = prompt(
                    "Enter discount type: percentage or fixed",
                    coupon.discountType
                );

                if (newType === null) return;

                const newValue = prompt(
                    "Enter discount value:",
                    coupon.discountValue
                );

                if (newValue === null) return;

                const code = newCode.trim().toUpperCase();
                const type = newType.trim().toLowerCase();
                const value = Number(newValue);

                if (!code || !["percentage", "fixed"].includes(type)
                    || !Number.isFinite(value) || value <= 0
                    || (type === "percentage" && value > 100)) {
                    alert("Please enter valid coupon details.");
                    return;
                }

                try {
                    const updateResponse = await fetch(
                        "https://localhost:7201/api/Coupon/" + coupon.id,
                        {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": "Bearer " + token
                            },
                            body: JSON.stringify({
                                code: code,
                                discountType: type,
                                discountValue: value,
                                isActive: coupon.isActive
                            })
                        }
                    );

                    if (!updateResponse.ok) {
                        throw new Error(await updateResponse.text());
                    }

                    alert("Coupon updated successfully!");
                    await loadAdminCoupons();

                } catch (error) {
                    alert("Unable to update coupon: " + error.message);
                }
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async function () {
                if (!confirm("Are you sure you want to delete " +
                    coupon.code + "?")) {
                    return;
                }
                try {
                    const deleteResponse = await fetch(
                        "https://localhost:7201/api/Coupon/" + coupon.id,
                        {
                            method: "DELETE",
                            headers: {
                                "Authorization": "Bearer " + token
                            }
                        }
                    );

                    if (!deleteResponse.ok) {
                        throw new Error("Unable to delete coupon.");
                    }

                    alert("Coupon deleted successfully!");
                    await loadAdminCoupons();

                } catch (error) {
                    alert(error.message);
                }
            });

            card.appendChild(details);
            card.appendChild(editButton);
            card.appendChild(deleteButton);

            container.appendChild(card);
        });

    } catch (error) {
        console.error("Load Coupons Error:", error);
        container.textContent = "Unable to load coupons.";
    }
}