// ADMIN LOGIN CREDENTIALS st
const ADMIN_USERNAME = "COFTEAHON";
const ADMIN_PASSWORD = "123456";

let isAdminLoggedIn = false;

// DEFAULT PRODUCTS st
const defaultProducts = [
  {
    id: 1,
    name: "Classic Americano",
    category: "Coffee",
    price: 80,
    stock: 50,
    alertLevel: 5,
    description: "Rich espresso with hot water.",
    image: "photo-1514432324607-a09d9b4aefdd"
  },
  {
    id: 2,
    name: "Cappuccino",
    category: "Coffee",
    price: 110,
    stock: 40,
    alertLevel: 5,
    description: "Espresso with creamy milk foam.",
    image: "photo-1572442388796-11668a67e53d"
  },
  {
    id: 3,
    name: "Iced Latte",
    category: "Coffee",
    price: 120,
    stock: 30,
    alertLevel: 5,
    description: "Chilled coffee and smooth milk.",
    image: "photo-1461023058943-07fcbe16d735"
  },
  {
    id: 4,
    name: "Milk Tea",
    category: "Tea",
    price: 90,
    stock: 35,
    alertLevel: 5,
    description: "Sweet, creamy, refreshing tea.",
    image: "photo-1558857563-b371033873b8"
  },
  {
    id: 5,
    name: "Green Tea",
    category: "Tea",
    price: 75,
    stock: 25,
    alertLevel: 5,
    description: "A soothing cup of green tea.",
    image: "photo-1544787219-7f47ccb76574"
  },
  {
    id: 6,
    name: "Iced Lemon Tea",
    category: "Tea",
    price: 85,
    stock: 30,
    alertLevel: 5,
    description: "Cool tea with a citrus twist.",
    image: "photo-1513558161293-cdaf765edfd7"
  },
  {
    id: 7,
    name: "Butter Croissant",
    category: "Bread",
    price: 65,
    stock: 25,
    alertLevel: 5,
    description: "Flaky, buttery baked goodness.",
    image: "photo-1555507036-ab1f4038808a"
  },
  {
    id: 8,
    name: "Chocolate Bread",
    category: "Bread",
    price: 55,
    stock: 30,
    alertLevel: 5,
    description: "Soft bread with chocolate filling.",
    image: "photo-1608198093002-ad4e005484c3"
  },
  {
    id: 9,
    name: "Classic Pandesal",
    category: "Bread",
    price: 10,
    stock: 100,
    alertLevel: 10,
    description: "A Filipino breakfast favorite.",
    image: "photo-1509440159596-0249088772ff"
  }
];

// STORAGE HELPERS st
function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value === null ? fallback : value;
  } catch (error) {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    alert("Unable to save data in this browser.");
  }
}

// PRODUCTS st
let products = readStorage("cofteahon_products", null);

if (!Array.isArray(products)) {
  products = defaultProducts.map(p => ({ ...p }));
}

products = products.map(p => ({
  ...p,
  stock: Number(p.stock ?? 0),
  alertLevel: Number(p.alertLevel ?? 5)
}));

saveStorage("cofteahon_products", products);

function saveProducts() {
  saveStorage("cofteahon_products", products);
}

// CART st
let cart = [];
let currentFilter = "All";

// ORDER HISTORY
let orderHistory = readStorage("cofteahon_orders", []);

if (!Array.isArray(orderHistory)) {
  orderHistory = [];
}

function saveHistory() {
  saveStorage("cofteahon_orders", orderHistory);
}

// ADMIN HISTORY st
let priceHistory = readStorage("cofteahon_price_history", []);
let activityHistory = readStorage("cofteahon_activity_history", []);

if (!Array.isArray(priceHistory)) priceHistory = [];
if (!Array.isArray(activityHistory)) activityHistory = [];

function savePriceHistory() {
  saveStorage("cofteahon_price_history", priceHistory);
}

function saveActivityHistory() {
  saveStorage("cofteahon_activity_history", activityHistory);
}

function addActivity(action, details) {
  activityHistory.unshift({
    date: new Date().toLocaleString(),
    action,
    details,
    admin: ADMIN_USERNAME
  });

  activityHistory = activityHistory.slice(0, 500);
  saveActivityHistory();
}

function recordPriceChange(name, oldPrice, newPrice) {
  priceHistory.unshift({
    date: new Date().toLocaleString(),
    product: name,
    oldPrice: Number(oldPrice),
    newPrice: Number(newPrice),
    admin: ADMIN_USERNAME
  });

  priceHistory = priceHistory.slice(0, 500);
  savePriceHistory();
}

// IMAGE HANDLERS st

function getProductImage(image) {
  if (!image) {
    return "https://placehold.co/700x400?text=CofTeaHon";
  }

  if (
    image.startsWith("https://") ||
    image.startsWith("http://") ||
    image.startsWith("data:image/")
  ) {
    return image;
  }

  return "https://images.unsplash.com/" +
    image +
    "?auto=format&fit=crop&w=700&q=80";
}

// DISPLAY PRODUCTS st

function renderProducts() {
  const container = document.getElementById("products");

  const filtered = currentFilter === "All"
    ? products
    : products.filter(p => p.category === currentFilter);

  if (filtered.length === 0) {
    container.innerHTML = `
      <p class="empty">No products available.</p>
    `;
    return;
  }

  container.innerHTML = filtered.map(p => `
    <article class="product">

      <img
        src="${escapeHTML(getProductImage(p.image))}"
        alt="${escapeHTML(p.name)}"
        loading="lazy"
      >

      <div class="product-info">
        <h3>${escapeHTML(p.name)}</h3>
        <p>${escapeHTML(p.description || "")}</p>

        <p>
          ${
            p.stock <= 0
              ? '<strong style="color:#a83232">Out of Stock</strong>'
              : `<small>Available: ${p.stock}</small>`
          }
        </p>

        <div class="product-bottom">

          <span class="price">
            ₱${Number(p.price).toFixed(2)}
          </span>

          <button class="btn add-btn"
            onclick="addToCart(${p.id})"
            ${p.stock <= 0 ? "disabled" : ""}>
            ${p.stock <= 0 ? "Unavailable" : "+ Add"}
          </button>

        </div>
      </div>

    </article>
  `).join("");
}

// MENU FILTER st
function filterMenu(category, button) {
  currentFilter = category;

  document.querySelectorAll(".filter-btn")
    .forEach(btn => btn.classList.remove("active"));

  if (button) button.classList.add("active");

  renderProducts();
}

// ADD TO CART st
function addToCart(id) {
  const product = products.find(p => p.id === id);

  if (!product || product.stock <= 0) {
    alert("This product is currently out of stock.");
    return;
  }

  const item = cart.find(p => p.id === id);

  if (item) {
    if (item.quantity >= product.stock) {
      alert("You cannot order more than the available stock.");
      return;
    }

    item.quantity++;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  renderCart();
}

// CART QUANTITY st
function changeQuantity(id, amount) {
  const item = cart.find(p => p.id === id);
  const product = products.find(p => p.id === id);

  if (!item || !product) return;

  const newQuantity = item.quantity + amount;

  if (newQuantity > product.stock) {
    alert("Maximum available stock reached.");
    return;
  }

  item.quantity = newQuantity;

  if (item.quantity <= 0) {
    cart = cart.filter(p => p.id !== id);
  }

  renderCart();
}

// DISPLAY CART st
function renderCart() {
  // Update cart with latest product prices and names
  cart = cart.map(item => {
    const currentProduct = products.find(p => p.id === item.id);

    if (!currentProduct) return item;

    return {
      ...item,
      name: currentProduct.name,
      price: currentProduct.price,
      stock: currentProduct.stock
    };
  });

  const count = cart.reduce(
    (sum, p) => sum + p.quantity, 0
  );

  const total = cart.reduce(
    (sum, p) => sum + p.price * p.quantity, 0
  );

  document.getElementById("cart-count").textContent = count;

  document.getElementById("cart-total").textContent =
    total.toFixed(2);

  const container = document.getElementById("cart-items");

  if (cart.length === 0) {
    container.innerHTML = `
      <p class="empty">
        Your cart is empty. Add something delicious!
      </p>
    `;
    return;
  }

  container.innerHTML = cart.map(p => `
    <div class="cart-item">

      <div>
        <strong>${escapeHTML(p.name)}</strong>

        <p>₱${Number(p.price).toFixed(2)} each</p>

        <p>
          Subtotal: ₱${(p.price * p.quantity).toFixed(2)}
        </p>
      </div>

      <div>
        <button onclick="changeQuantity(${p.id}, -1)">−</button>

        ${p.quantity}

        <button onclick="changeQuantity(${p.id}, 1)">+</button>
      </div>

    </div>
  `).join("");
}

// OPEN / CLOSE CART st
function toggleCart(open) {
  document.getElementById("cart-panel")
    .classList.toggle("open", open);

  document.getElementById("overlay")
    .classList.toggle("show", open);
}

// CHECKOUT st
function checkout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const customerName = prompt(
    "Please enter the customer's name:"
  );

  if (customerName === null) return;

  if (!customerName.trim()) {
    alert("Please enter a customer name.");
    return;
  }

  // Check stock before completing order
  for (const item of cart) {
    const product = products.find(p => p.id === item.id);

    if (!product || product.stock < item.quantity) {
      alert(
        "Insufficient stock for " + item.name +
        ". Please update your cart."
      );
      renderCart();
      return;
    }
  }

  const total = cart.reduce(
    (sum, p) => sum + p.price * p.quantity, 0
  );

  const order = {
    id: Date.now(),
    customer: customerName.trim(),
    date: new Date().toLocaleString(),

    items: cart.map(p => ({
      id: p.id,
      name: p.name,
      price: p.price,
      quantity: p.quantity,
      subtotal: p.price * p.quantity
    })),

    total
  };

  // Deduct stock automatically
  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);

    if (product) {
      product.stock -= item.quantity;
    }
  });

  saveProducts();

  orderHistory.unshift(order);
  saveHistory();

  addActivity(
    "Customer Order",
    customerName.trim() +
    " ordered products worth ₱" + total.toFixed(2)
  );

  cart = [];

  renderCart();
  renderProducts();
  toggleCart(false);

  alert(
    "ORDER SUCCESSFUL!\n\n" +
    "Customer: " + order.customer +
    "\nOrder ID: " + order.id +
    "\nTotal: ₱" + total.toFixed(2) +
    "\n\nOrder saved and stocks deducted."
  );
}

// ORDER HISTORY st
function showHistory() {
  document.getElementById("history-overlay")
    .classList.add("show");

  renderHistory();
}

function closeHistory() {
  document.getElementById("history-overlay")
    .classList.remove("show");
}

function renderHistory() {
  const container = document.getElementById("history-list");

  document.getElementById("total-orders").textContent =
    orderHistory.length;

  const totalSales = orderHistory.reduce(
    (sum, order) => sum + Number(order.total || 0), 0
  );

  document.getElementById("total-sales").textContent =
    "₱" + totalSales.toFixed(2);

  if (orderHistory.length === 0) {
    container.innerHTML = `
      <div class="no-history">
        <h3>📋 No Orders Yet</h3>
        <p>Your customer orders will appear here.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = orderHistory.map(order => `
    <div class="history-card">

      <h3>Order #${order.id}</h3>

      <p>
        <strong>Customer:</strong>
        ${escapeHTML(order.customer)}
      </p>

      <p>
        <strong>Date:</strong>
        ${escapeHTML(order.date)}
      </p>

      <div class="history-products">
        ${(order.items || []).map(item => `
          <p>
            ${escapeHTML(item.name)}
            × ${item.quantity}
            = ₱${Number(item.subtotal).toFixed(2)}
          </p>
        `).join("")}
      </div>

      <p class="history-total">
        Total: ₱${Number(order.total).toFixed(2)}
      </p>

    </div>
  `).join("");
}

// CLEAR ORDER HISTORY st
function clearHistory() {
  if (orderHistory.length === 0) {
    alert("There is no order history to clear.");
    return;
  }

  const confirmClear = confirm(
    "Are you sure you want to delete ALL order history?\n\nThis action cannot be undone."
  );

  if (confirmClear) {
    orderHistory = [];

    saveHistory();
    renderHistory();

    alert("Order history cleared successfully!");
  }
}

// HTML ESCAPE st
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

// ADMIN LOGIN st
function openAdminLogin() {
  document.getElementById("admin-login-overlay")
    .classList.add("show");

  document.getElementById("admin-login-error")
    .textContent = "";

  document.getElementById("admin-login-form")
    .reset();

  document.getElementById("admin-username")
    .focus();
}

function closeAdminLogin() {
  document.getElementById("admin-login-overlay")
    .classList.remove("show");
}

document.getElementById("admin-login-form")
  .addEventListener("submit", function(e) {

    e.preventDefault();

    const username = document.getElementById("admin-username")
      .value.trim();

    const password = document.getElementById("admin-password")
      .value;

    if (
      username === ADMIN_USERNAME &&
      password === ADMIN_PASSWORD
    ) {
      isAdminLoggedIn = true;

      closeAdminLogin();

      document.getElementById("admin-panel-overlay")
        .classList.add("show");

      addActivity("Admin Login", "Administrator logged in.");

      refreshAdminPanel();
      showAdminPage("dashboard");

    } else {
      document.getElementById("admin-login-error")
        .textContent = "Incorrect admin name or password.";
    }
  });

// ADMIN LOGOUT st

function adminLogout() {
  if (!isAdminLoggedIn) return;

  addActivity("Admin Logout", "Administrator logged out.");

  isAdminLoggedIn = false;

  document.getElementById("admin-panel-overlay")
    .classList.remove("show");

  alert("You have successfully logged out.");
}

// ADMIN NAVIGATION st
function showAdminPage(page, button) {
  if (!isAdminLoggedIn) return;

  document.querySelectorAll(".admin-page")
    .forEach(p => p.classList.remove("active"));

  document.querySelectorAll(".admin-tab")
    .forEach(b => b.classList.remove("active"));

  const selectedPage = document.getElementById("admin-" + page);

  if (selectedPage) {
    selectedPage.classList.add("active");
  }

  if (button) {
    button.classList.add("active");
  } else {
    document.querySelectorAll(".admin-tab").forEach(b => {
      if (b.getAttribute("onclick")?.includes("'" + page + "'")) {
        b.classList.add("active");
      }
    });
  }

  refreshAdminPanel();
}

// REFRESH ADMIN PANEL st
function refreshAdminPanel() {
  if (!isAdminLoggedIn) return;

  renderAdminDashboard();
  renderAdminProducts();
  renderAdminStocks();
  renderPriceHistory();
  renderActivityHistory();
  renderReports();
}


// ADMIN DASHBOARD st
function renderAdminDashboard() {
  const totalStock = products.reduce(
    (sum, p) => sum + Number(p.stock), 0
  );

  const inventoryValue = products.reduce(
    (sum, p) => sum + Number(p.price) * Number(p.stock), 0
  );

  const lowStockProducts = products.filter(
    p => p.stock <= p.alertLevel
  );

  document.getElementById("admin-total-products").textContent =
    products.length;

  document.getElementById("admin-total-stock").textContent =
    totalStock;

  document.getElementById("admin-inventory-value").textContent =
    "₱" + inventoryValue.toFixed(2);

  document.getElementById("admin-low-stock-count").textContent =
    lowStockProducts.length;

  const lowStockContainer =
    document.getElementById("admin-low-stock-list");

  if (lowStockProducts.length === 0) {
    lowStockContainer.innerHTML = `
      <p class="admin-empty">
        All products have sufficient stock.
      </p>
    `;
  } else {
    lowStockContainer.innerHTML = lowStockProducts.map(p => `
      <div class="admin-list-item">
        <strong>${escapeHTML(p.name)}</strong>

        <span class="stock-status ${
          p.stock === 0 ? "stock-out" : "stock-low"
        }">
          ${p.stock === 0 ? "OUT OF STOCK" : "LOW STOCK"}
        </span>

        <p>Remaining: ${p.stock}</p>
      </div>
    `).join("");
  }

  const recentContainer =
    document.getElementById("admin-recent-activity");

  if (activityHistory.length === 0) {
    recentContainer.innerHTML =
      '<p class="admin-empty">No activity recorded yet.</p>';
  } else {
    recentContainer.innerHTML = activityHistory
      .slice(0, 8)
      .map(a => `
        <div class="admin-list-item">
          <strong>${escapeHTML(a.action)}</strong>
          <p>${escapeHTML(a.details)}</p>
          <small>${escapeHTML(a.date)}</small>
        </div>
      `).join("");
  }
}


// PRODUCT MANAGEMENT st
function renderAdminProducts() {
  const container =
    document.getElementById("admin-products-table");

  container.innerHTML = products.map(p => `
    <tr>
      <td>${escapeHTML(p.name)}</td>
      <td>${escapeHTML(p.category)}</td>
      <td>₱${Number(p.price).toFixed(2)}</td>
      <td>${p.stock}</td>
      <td>
        <button class="admin-edit-button"
          onclick="editProduct(${p.id})">
          Edit
        </button>

        <button class="admin-delete-button"
          onclick="deleteProduct(${p.id})">
          Delete
        </button>
      </td>
    </tr>
  `).join("");
}


// ADD / UPDATE PRODUCTS st
document.getElementById("admin-product-form")
  .addEventListener("submit", function(e) {

    e.preventDefault();

    if (!isAdminLoggedIn) return;

    const id = document.getElementById("edit-product-id").value;

    const name = document.getElementById("admin-product-name")
      .value.trim();

    const category = document.getElementById("admin-product-category")
      .value;

    const price = Number(
      document.getElementById("admin-product-price").value
    );

    const stock = Number(
      document.getElementById("admin-product-stock").value
    );

    const alertLevel = Number(
      document.getElementById("admin-product-alert").value
    );

    const image = document.getElementById("admin-product-image")
      .value.trim();

    const description = document.getElementById("admin-product-description")
      .value.trim();

    if (
      !name ||
      price < 0 ||
      stock < 0 ||
      alertLevel < 0 ||
      !Number.isInteger(stock) ||
      !Number.isInteger(alertLevel)
    ) {
      alert("Please enter valid product information.");
      return;
    }

    if (id) {
      const product = products.find(p => p.id === Number(id));

      if (!product) return;

      const oldPrice = product.price;
      const oldName = product.name;

      product.name = name;
      product.category = category;
      product.price = price;
      product.stock = stock;
      product.alertLevel = alertLevel;
      product.image = image;
      product.description = description;

      if (oldPrice !== price) {
        recordPriceChange(name, oldPrice, price);
      }

      addActivity(
        "Product Updated",
        oldName + " was updated."
      );

      alert("Product updated successfully!");

    } else {
      const newProduct = {
        id: Date.now(),
        name,
        category,
        price,
        stock,
        alertLevel,
        image,
        description
      };

      products.push(newProduct);

      addActivity(
        "Product Added",
        name + " was added to the product list."
      );

      alert("New product added successfully!");
    }

    saveProducts();
    resetProductForm();

    renderProducts();
    renderCart();
    refreshAdminPanel();
  });


// EDIT PRODUCT st
function editProduct(id) {
  if (!isAdminLoggedIn) return;

  const product = products.find(p => p.id === id);

  if (!product) return;

  document.getElementById("edit-product-id").value =
    product.id;

  document.getElementById("admin-product-name").value =
    product.name;

  document.getElementById("admin-product-category").value =
    product.category;

  document.getElementById("admin-product-price").value =
    product.price;

  document.getElementById("admin-product-stock").value =
    product.stock;

  document.getElementById("admin-product-alert").value =
    product.alertLevel;

  document.getElementById("admin-product-image").value =
    product.image || "";

  document.getElementById("admin-product-description").value =
    product.description || "";

  document.getElementById("product-form-title").textContent =
    "✏️ Edit Product";

  document.getElementById("save-product-button").textContent =
    "Update Product";

  document.getElementById("admin-products")
    .scrollIntoView({ behavior: "smooth" });
}

// RESET PRODUCT FORM st
function resetProductForm() {
  document.getElementById("admin-product-form").reset();

  document.getElementById("edit-product-id").value = "";

  document.getElementById("admin-product-alert").value = 5;

  document.getElementById("product-form-title").textContent =
    "➕ Add New Product";

  document.getElementById("save-product-button").textContent =
    "Save Product";
}


// DELETE PRODUCT st
function deleteProduct(id) {
  if (!isAdminLoggedIn) return;

  const product = products.find(p => p.id === id);

  if (!product) return;

  if (!confirm("Are you sure you want to delete " + product.name + "?")) {
    return;
  }

  products = products.filter(p => p.id !== id);
  cart = cart.filter(p => p.id !== id);

  saveProducts();

  renderCart();
  renderProducts();

  addActivity(
    "Product Deleted",
    product.name + " was removed from products."
  );

  refreshAdminPanel();

  alert("Product deleted.");
}


// STOCK MANAGEMENT st
function getStockStatus(product) {
  if (product.stock <= 0) {
    return '<span class="stock-status stock-out">Out of Stock</span>';
  }

  if (product.stock <= product.alertLevel) {
    return '<span class="stock-status stock-low">Low Stock</span>';
  }

  return '<span class="stock-status stock-good">In Stock</span>';
}

function renderAdminStocks() {
  document.getElementById("admin-stock-table").innerHTML =
    products.map(p => `
      <tr>
        <td>${escapeHTML(p.name)}</td>
        <td>₱${Number(p.price).toFixed(2)}</td>
        <td>${p.stock}</td>
        <td>${p.alertLevel}</td>
        <td>${getStockStatus(p)}</td>
      </tr>
    `).join("");

  document.getElementById("stock-product-select").innerHTML =
    products.map(p => `
      <option value="${p.id}">
        ${escapeHTML(p.name)} (Current: ${p.stock})
      </option>
    `).join("");
}


// STOCK ADJUSTMENT st
document.getElementById("stock-adjustment-form")
  .addEventListener("submit", function(e) {

    e.preventDefault();

    if (!isAdminLoggedIn) return;

    const id = Number(
      document.getElementById("stock-product-select").value
    );

    const type = document.getElementById("stock-adjustment-type").value;

    const quantity = Number(
      document.getElementById("stock-adjustment-quantity").value
    );

    const reason = document.getElementById("stock-adjustment-reason")
      .value.trim();

    const product = products.find(p => p.id === id);

    if (!product) return;

    if (quantity < 0 || !Number.isInteger(quantity)) {
      alert("Quantity must be a whole number and cannot be negative.");
      return;
    }

    const oldStock = product.stock;

    if (type === "add") {
      product.stock += quantity;
    }

    if (type === "subtract") {
      if (quantity > product.stock) {
        alert("You cannot deduct more than the current stock.");
        return;
      }

      product.stock -= quantity;
    }

    if (type === "set") {
      product.stock = quantity;
    }

    saveProducts();

    addActivity(
      "Stock Adjustment",
      product.name + ": " + oldStock +
      " → " + product.stock +
      ". Reason: " + reason
    );

    renderProducts();
    renderCart();
    refreshAdminPanel();

    this.reset();

    alert(
      "Stock updated successfully!\n\n" +
      product.name +
      "\nPrevious stock: " + oldStock +
      "\nNew stock: " + product.stock
    );
  });


// PRICE HISTORY st
function renderPriceHistory() {
  const container =
    document.getElementById("admin-price-history-table");

  if (priceHistory.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="5" class="admin-empty">
          No price changes recorded yet.
        </td>
      </tr>
    `;
    return;
  }

  container.innerHTML = priceHistory.map(h => `
    <tr>
      <td>${escapeHTML(h.date)}</td>
      <td>${escapeHTML(h.product)}</td>
      <td>₱${Number(h.oldPrice).toFixed(2)}</td>
      <td>₱${Number(h.newPrice).toFixed(2)}</td>
      <td>${escapeHTML(h.admin)}</td>
    </tr>
  `).join("");
}


// ACTIVITY HISTORY st
function renderActivityHistory() {
  const container =
    document.getElementById("admin-activity-table");

  if (activityHistory.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="4" class="admin-empty">
          No activity recorded.
        </td>
      </tr>
    `;
    return;
  }

  container.innerHTML = activityHistory.map(a => `
    <tr>
      <td>${escapeHTML(a.date)}</td>
      <td>${escapeHTML(a.action)}</td>
      <td>${escapeHTML(a.details)}</td>
      <td>${escapeHTML(a.admin)}</td>
    </tr>
  `).join("");
}


// REPORTS st
function renderReports() {
  document.getElementById("report-coffee-count").textContent =
    products.filter(p => p.category === "Coffee").length;

  document.getElementById("report-tea-count").textContent =
    products.filter(p => p.category === "Tea").length;

  document.getElementById("report-bread-count").textContent =
    products.filter(p => p.category === "Bread").length;

  const totalStock = products.reduce(
    (sum, p) => sum + p.stock, 0
  );

  const totalValue = products.reduce(
    (sum, p) => sum + p.price * p.stock, 0
  );

  const lowStock = products.filter(
    p => p.stock <= p.alertLevel
  ).length;

  document.getElementById("admin-report-summary").innerHTML = `
    <p><strong>Total Products:</strong> ${products.length}</p>
    <p><strong>Total Stock Units:</strong> ${totalStock}</p>
    <p><strong>Inventory Value:</strong> ₱${totalValue.toFixed(2)}</p>
    <p><strong>Low / Out of Stock:</strong> ${lowStock}</p>
  `;

  const sales = orderHistory.reduce(
    (sum, order) => sum + Number(order.total || 0), 0
  );

  document.getElementById("admin-sales-report").innerHTML = `
    <p><strong>Total Orders:</strong> ${orderHistory.length}</p>
    <p><strong>Total Recorded Sales:</strong> ₱${sales.toFixed(2)}</p>
  `;
}

// EXPORT INVENTORY CSV st
function exportInventoryCSV() {
  if (!isAdminLoggedIn) return;

  const rows = [
    [
      "Product ID",
      "Product Name",
      "Category",
      "Price",
      "Stock",
      "Low Stock Alert",
      "Inventory Value"
    ]
  ];

  products.forEach(p => {
    rows.push([
      p.id,
      p.name,
      p.category,
      p.price,
      p.stock,
      p.alertLevel,
      (p.price * p.stock).toFixed(2)
    ]);
  });

  const csv = rows.map(row =>
    row.map(value =>
      '"' + String(value).replace(/"/g, '""') + '"'
    ).join(",")
  ).join("\n");

  const blob = new Blob(
    ["\uFEFF" + csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "CofTeaHon_Inventory_Report.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

// CONTACT FORM st
document.getElementById("contact-form")
  .addEventListener("submit", function(e) {

    e.preventDefault();

    alert(
      "Thank you for contacting CofTeaHon!\n\n" +
      "This demo form does not send messages yet."
    );

    this.reset();
  });

// CURRENT YEAR st  
document.getElementById("year").textContent =
  new Date().getFullYear();

// INITIALIZE st
renderProducts();
renderCart();