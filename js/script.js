/**
 * AgroChain - Script de Interactividad
 * Gestión de Animaciones, Catálogo, Carrito y Formularios
 */

document.addEventListener("DOMContentLoaded", () => {
    // Inicializar componentes
    initHeaderScroll();
    initMobileMenu();
    initScrollReveal();
    initStatsCounter();

    // Rutas específicas según la página activa
    const path = window.location.pathname;

    if (path.includes("productos.html")) {
        initCatalog();
    } else if (path.includes("pedidos.html")) {
        initTracker();
    } else if (path.includes("contacto.html")) {
        initContactFAQ();
    } else if (path.includes("login.html") || path.includes("registro.html")) {
        initAuthForms();
    }

    // Sincronizar el badge del carrito en la carga inicial de todas las páginas
    updateCartBadge();
});

/* ==========================================
   NAVEGACIÓN Y EFECTOS GENERALES
   ========================================== */

// Cambiar el diseño del header al hacer scroll
function initHeaderScroll() {
    const header = document.querySelector("header");
    if (!header) return;

    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    });
}

// Menú Hamburguesa para Móviles
function initMobileMenu() {
    const menuToggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector("nav");

    if (menuToggle && nav) {
        menuToggle.addEventListener("click", () => {
            nav.classList.toggle("mobile-open");
        });
    }
}

// Toast Notifications Reutilizables
function showToast(message, type = "success") {
    // Remover toast anterior si existe
    const existingToast = document.querySelector(".toast");
    if (existingToast) existingToast.remove();

    // Crear elemento toast
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;

    const icon = type === "success" ? "✓" : "✗";

    toast.innerHTML = `
        <span class="toast-icon">${icon}</span>
        <span class="toast-message">${message}</span>
    `;

    document.body.appendChild(toast);

    // Forzar reflow para animación
    setTimeout(() => toast.classList.add("show"), 10);

    // Auto-eliminar
    setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}

/* ==========================================
   SCROLL REVEAL (INTERSECTION OBSERVER)
   ========================================== */
function initScrollReveal() {
    const reveals = document.querySelectorAll(".reveal");
    if (reveals.length === 0) return;

    const observerOptions = {
        root: null,
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                // Una vez revelado, dejamos de observarlo para rendimiento
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    reveals.forEach(element => {
        revealObserver.observe(element);
    });
}

/* ==========================================
   CONTADORES ESTADÍSTICOS ANIMADOS
   ========================================== */
function initStatsCounter() {
    const statsSection = document.querySelector(".estadisticas");
    if (!statsSection) return;

    const numbers = statsSection.querySelectorAll(".stat-number");
    let animated = false;

    const startCounting = () => {
        numbers.forEach(num => {
            const target = parseInt(num.getAttribute("data-target"), 10);
            let count = 0;
            const duration = 1500; // ms
            const speed = target / (duration / 16); // 60 FPS aprox.

            const updateCount = () => {
                count += speed;
                if (count < target) {
                    num.innerText = Math.ceil(count);
                    requestAnimationFrame(updateCount);
                } else {
                    num.innerText = target;
                }
            };
            updateCount();
        });
    };

    // Observar sección para iniciar la cuenta en scroll
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) {
                animated = true;
                startCounting();
            }
        });
    }, { threshold: 0.3 });

    statsObserver.observe(statsSection);
}

/* ==========================================
   CATÁLOGO DE PRODUCTOS Y CARRITO
   ========================================== */

// Base de Datos de Productos Mockup
const PRODUCTOS_DATA = [
    { id: 1, name: "Tomate Orgánico", category: "verduras", price: 2.50, unit: "kg", image: "https://images.unsplash.com/photo-1595855759920-86582396756a?w=400", stock: 150, desc: "Tomates frescos cultivados sin pesticidas químicos." },
    { id: 2, name: "Manzana Gala", category: "frutas", price: 3.20, unit: "kg", image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=400", stock: 120, desc: "Manzanas dulces y crujientes recolectadas de huertos certificados." },
    { id: 3, name: "Arroz Integral Premium", category: "granos", price: 1.80, unit: "kg", image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400", stock: 300, desc: "Granos enteros seleccionados de alta digestibilidad." },
    { id: 4, name: "Fertilizante Ecológico", category: "herramientas", price: 15.00, unit: "und", image: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=400", stock: 45, desc: "Nutrientes orgánicos para fortalecer todo tipo de plantas." },
    { id: 5, name: "Zanahoria Baby", category: "verduras", price: 1.90, unit: "kg", image: "https://images.unsplash.com/photo-1447124476134-31f9ee699a0f?w=400", stock: 90, desc: "Zanahorias tiernas y dulces listas para consumo." },
    { id: 6, name: "Plátano Orgánico", category: "frutas", price: 1.50, unit: "mano", image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400", stock: 200, desc: "Plátanos ricos en potasio, cultivados sustentablemente." },
    { id: 7, name: "Pala de Mano Ergonómica", category: "herramientas", price: 9.99, unit: "und", image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400", stock: 25, desc: "Herramienta de acero inoxidable con mango de madera cómoda." },
    { id: 8, name: "Quinua Real", category: "granos", price: 4.50, unit: "kg", image: "https://images.unsplash.com/photo-1508747702722-e263c7b233e4?w=400", stock: 150, desc: "Superalimento andino con alto contenido proteico." }
];

let cart = JSON.parse(localStorage.getItem("agrochain_cart")) || [];

function initCatalog() {
    const productsGrid = document.querySelector(".products-grid");
    const categoryButtons = document.querySelectorAll(".category-btn");
    const searchInput = document.querySelector(".search-input");

    // Renderizado inicial
    renderProducts(PRODUCTOS_DATA);

    // Filtro por categoría
    categoryButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            categoryButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            filterAndSearchProducts();
        });
    });

    // Filtro por buscador
    if (searchInput) {
        searchInput.addEventListener("input", filterAndSearchProducts);
    }

    // Setup Carrito Panel
    const cartToggle = document.querySelector(".cart-nav-btn");
    const cartPanel = document.querySelector(".cart-panel");
    const cartClose = document.querySelector(".cart-close");
    const cartOverlay = document.querySelector(".cart-overlay");

    if (cartToggle && cartPanel && cartClose && cartOverlay) {
        const toggleCart = () => {
            cartPanel.classList.toggle("open");
            cartOverlay.classList.toggle("open");
            renderCartItems();
        };

        cartToggle.addEventListener("click", toggleCart);
        cartClose.addEventListener("click", toggleCart);
        cartOverlay.addEventListener("click", toggleCart);
    }
}

function renderProducts(products) {
    const grid = document.querySelector(".products-grid");
    if (!grid) return;

    grid.innerHTML = "";

    if (products.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">
            No se encontraron productos coincidentes.
        </div>`;
        return;
    }

    products.forEach(prod => {
        const card = document.createElement("div");
        card.className = "product-card reveal active"; // ya activa o se activará por scroll

        card.innerHTML = `
            <div class="product-image">
                <span class="product-tag">${prod.category}</span>
                <img src="${prod.image}" alt="${prod.name}">
            </div>
            <div class="product-details">
                <h3 class="product-title">${prod.name}</h3>
                <p class="product-desc">${prod.desc}</p>
                <div class="product-meta">
                    <span class="product-price">$${prod.price.toFixed(2)} / ${prod.unit}</span>
                    <span class="product-stock">Stock: ${prod.stock}</span>
                </div>
                <button class="btn-add-cart" onclick="addToCart(${prod.id})">
                    <span>🛒 Agregar al Carrito</span>
                </button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function filterAndSearchProducts() {
    const activeCategoryBtn = document.querySelector(".category-btn.active");
    const searchInput = document.querySelector(".search-input");

    const category = activeCategoryBtn ? activeCategoryBtn.getAttribute("data-category") : "todos";
    const searchQuery = searchInput ? searchInput.value.toLowerCase().trim() : "";

    let filtered = PRODUCTOS_DATA;

    if (category !== "todos") {
        filtered = filtered.filter(p => p.category === category);
    }

    if (searchQuery !== "") {
        filtered = filtered.filter(p =>
            p.name.toLowerCase().includes(searchQuery) ||
            p.desc.toLowerCase().includes(searchQuery)
        );
    }

    renderProducts(filtered);
}

// Acciones del Carrito (Globales para fácil invocación desde el HTML dinámico)
window.addToCart = function (productId) {
    const product = PRODUCTOS_DATA.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);

    if (existing) {
        if (existing.qty < product.stock) {
            existing.qty += 1;
            showToast(`${product.name} agregado nuevamente.`);
        } else {
            showToast("Stock máximo alcanzado", "error");
            return;
        }
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            qty: 1,
            unit: product.unit
        });
        showToast(`${product.name} agregado al carrito.`);
    }

    saveCart();
    updateCartBadge();
    renderCartItems();
};

function saveCart() {
    localStorage.setItem("agrochain_cart", JSON.stringify(cart));
}

function updateCartBadge() {
    const badge = document.querySelector(".cart-count");
    if (!badge) return;

    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    badge.innerText = totalItems;
    badge.style.display = totalItems > 0 ? "flex" : "none";
}

function renderCartItems() {
    const container = document.querySelector(".cart-items");
    const totalEl = document.getElementById("cart-total");

    if (!container) return;

    container.innerHTML = "";

    if (cart.length === 0) {
        container.innerHTML = `<div style="text-align: center; padding: 40px 0; color: var(--text-muted);">
            El carrito está vacío.
        </div>`;
        if (totalEl) totalEl.innerText = "$0.00";
        return;
    }

    let grandTotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.qty;
        grandTotal += itemTotal;

        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <h4 class="cart-item-title">${item.name}</h4>
                <div class="cart-item-price">$${item.price.toFixed(2)} / ${item.unit}</div>
                <div class="cart-item-qty">
                    <button class="cart-qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button class="cart-qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeCartItem(${item.id})">🗑️</button>
        `;
        container.appendChild(div);
    });

    if (totalEl) totalEl.innerText = `$${grandTotal.toFixed(2)}`;
}

window.updateQty = function (id, change) {
    const item = cart.find(i => i.id === id);
    if (!item) return;

    const product = PRODUCTOS_DATA.find(p => p.id === id);
    const newQty = item.qty + change;

    if (newQty <= 0) {
        removeCartItem(id);
    } else if (product && newQty > product.stock) {
        showToast("No hay suficiente stock.", "error");
    } else {
        item.qty = newQty;
        saveCart();
        updateCartBadge();
        renderCartItems();
    }
};

window.removeCartItem = function (id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartBadge();
    renderCartItems();
    showToast("Producto eliminado del carrito.", "error");
};

/* ==========================================
   RASTEADOR DE PEDIDOS INTERACTIVO
   ========================================== */
const TIMELINE_STEPS = ["recibido", "preparando", "transito", "entregado"];

function initTracker() {
    renderTrackerOrderItems();
    updateTrackerUI();

    // Configurar simulador
    const nextBtn = document.getElementById("sim-next-step");
    const prevBtn = document.getElementById("sim-prev-step");
    const resetBtn = document.getElementById("sim-reset");

    if (nextBtn) {
        nextBtn.addEventListener("click", () => {
            let statusIdx = parseInt(localStorage.getItem("agrochain_order_status_index") || "0", 10);
            if (statusIdx < TIMELINE_STEPS.length - 1) {
                statusIdx++;
                localStorage.setItem("agrochain_order_status_index", statusIdx.toString());
                updateTrackerUI();
                showToast(`Estado actualizado: ${TIMELINE_STEPS[statusIdx].toUpperCase()}`);
            } else {
                showToast("El pedido ya fue entregado.", "error");
            }
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", () => {
            let statusIdx = parseInt(localStorage.getItem("agrochain_order_status_index") || "0", 10);
            if (statusIdx > 0) {
                statusIdx--;
                localStorage.setItem("agrochain_order_status_index", statusIdx.toString());
                updateTrackerUI();
                showToast(`Estado regresado a: ${TIMELINE_STEPS[statusIdx].toUpperCase()}`);
            }
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            localStorage.setItem("agrochain_order_status_index", "0");
            updateTrackerUI();
            showToast("Simulador reiniciado a estado RECIBIDO.");
        });
    }
}

function updateTrackerUI() {
    const statusIdx = parseInt(localStorage.getItem("agrochain_order_status_index") || "0", 10);
    const steps = document.querySelectorAll(".tracker-step");
    const progressBar = document.querySelector(".tracker-progress-bar");

    if (steps.length === 0) return;

    // Actualizar barras y pasos
    steps.forEach((step, idx) => {
        step.classList.remove("active", "completed");

        if (idx < statusIdx) {
            step.classList.add("completed");
        } else if (idx === statusIdx) {
            step.classList.add("active");
        }
    });

    // Calcular porcentaje de barra
    const percent = (statusIdx / (TIMELINE_STEPS.length - 1)) * 100;
    if (progressBar) {
        progressBar.style.width = `${percent}%`;
    }
}

function renderTrackerOrderItems() {
    const container = document.getElementById("tracker-order-items");
    const totalEl = document.getElementById("tracker-order-total");

    if (!container) return;

    // Usar el carrito simulado como pedido activo
    const orderItems = JSON.parse(localStorage.getItem("agrochain_cart")) || [];

    if (orderItems.length === 0) {
        container.innerHTML = `<tr>
            <td colspan="4" style="text-align: center; color: var(--text-muted); padding: 30px;">
                No hay pedidos activos actualmente. Ve al <a href="productos.html" style="color: var(--primary-light); font-weight:600;">Catálogo</a> para realizar un pedido.
            </td>
        </tr>`;
        if (totalEl) totalEl.innerText = "$0.00";

        // Esconder panel de tracker y mostrar mensaje si no hay pedido
        const trackerContainer = document.querySelector(".tracker-container");
        const simulatorPanel = document.querySelector(".simulator-panel");
        if (trackerContainer) trackerContainer.style.opacity = "0.3";
        if (simulatorPanel) simulatorPanel.style.display = "none";
        return;
    }

    container.innerHTML = "";
    let total = 0;

    orderItems.forEach(item => {
        const subtotal = item.price * item.qty;
        total += subtotal;

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>
                <div style="display:flex; align-items:center; gap:10px;">
                    <img src="${item.image}" alt="${item.name}" style="width:40px; height:40px; object-fit:cover; border-radius:4px;">
                    <strong>${item.name}</strong>
                </div>
            </td>
            <td>$${item.price.toFixed(2)}</td>
            <td>${item.qty} ${item.unit}</td>
            <td><strong>$${subtotal.toFixed(2)}</strong></td>
        `;
        container.appendChild(tr);
    });

    if (totalEl) totalEl.innerText = `$${total.toFixed(2)}`;

    // Asegurar que se muestre el simulador
    const trackerContainer = document.querySelector(".tracker-container");
    const simulatorPanel = document.querySelector(".simulator-panel");
    if (trackerContainer) trackerContainer.style.opacity = "1";
    if (simulatorPanel) simulatorPanel.style.display = "flex";
}

/* ==========================================
   CONTACTO & PREGUNTAS FRECUENTES (FAQ)
   ========================================== */
function initContactFAQ() {
    // Acordeón FAQ
    const faqQuestions = document.querySelectorAll(".faq-question");

    faqQuestions.forEach(q => {
        q.addEventListener("click", () => {
            const item = q.parentElement;

            // Cerrar otros abiertos
            document.querySelectorAll(".faq-item").forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove("open");
                }
            });

            item.classList.toggle("open");
        });
    });

    // Validación Formulario
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const nombre = document.getElementById("nombre").value.trim();
            const email = document.getElementById("email").value.trim();
            const mensaje = document.getElementById("mensaje").value.trim();

            if (!nombre || !email || !mensaje) {
                showToast("Por favor complete todos los campos obligatorios.", "error");
                return;
            }

            showToast("Mensaje enviado correctamente. Te responderemos pronto!");
            contactForm.reset();
        });
    }
}

/* ==========================================
   INICIO DE SESIÓN & REGISTRO MULTI-PASO
   ========================================== */
function initAuthForms() {
    // Registro Multi-paso
    const formSteps = document.querySelectorAll(".form-step");
    const dots = document.querySelectorAll(".step-dot");
    const btnNext = document.getElementById("btn-next-step");
    const btnPrev = document.getElementById("btn-prev-step");
    const registerForm = document.getElementById("registerForm");

    let currentStep = 0;

    const updateStepsUI = () => {
        formSteps.forEach((step, idx) => {
            step.classList.toggle("active", idx === currentStep);
        });

        dots.forEach((dot, idx) => {
            dot.classList.remove("active", "completed");
            if (idx < currentStep) {
                dot.classList.add("completed");
            } else if (idx === currentStep) {
                dot.classList.add("active");
            }
        });

        // Controlar botones
        if (currentStep === 0) {
            if (btnPrev) btnPrev.style.display = "none";
        } else {
            if (btnPrev) btnPrev.style.display = "inline-flex";
        }

        if (btnNext) {
            if (currentStep === formSteps.length - 1) {
                btnNext.innerText = "Registrar Cuenta";
            } else {
                btnNext.innerText = "Siguiente →";
            }
        }
    };

    // Iniciar UI
    if (formSteps.length > 0) {
        updateStepsUI();
    }

    if (btnNext) {
        btnNext.addEventListener("click", () => {
            // Validar paso actual
            const currentInputs = formSteps[currentStep].querySelectorAll("input, select");
            let valid = true;

            currentInputs.forEach(input => {
                if (input.hasAttribute("required") && !input.value.trim()) {
                    valid = false;
                    input.style.borderColor = "#ef4444";
                } else {
                    input.style.borderColor = "";
                }
            });

            if (!valid) {
                showToast("Complete los datos requeridos.", "error");
                return;
            }

            if (currentStep < formSteps.length - 1) {
                currentStep++;
                updateStepsUI();
            } else {
                // Submit final alternativo
                if (registerForm) {
                    registerForm.dispatchEvent(new Event("submit"));
                }
            }
        });
    }

    if (btnPrev) {
        btnPrev.addEventListener("click", () => {
            if (currentStep > 0) {
                currentStep--;
                updateStepsUI();
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener("submit", (e) => {
            e.preventDefault();
            showToast("Cuenta creada con éxito! Bienvenido a AgroChain.");
            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);
        });
    }

    // Login Form
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("email").value.trim();
            const pass = document.getElementById("password").value.trim();

            if (!email || !pass) {
                showToast("Por favor ingresa tus credenciales.", "error");
                return;
            }

            showToast("Inicio de sesión exitoso. Redireccionando...");
            setTimeout(() => {
                window.location.href = "../index.html";
            }, 1200);
        });
    }
}