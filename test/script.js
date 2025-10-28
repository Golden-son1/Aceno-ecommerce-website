// This event listener ensures that the script runs only after the entire HTML document has been loaded.
document.addEventListener("DOMContentLoaded", () => {

    // =========================================================================
    // --- 1. ELEMENT SELECTION ---
    // =========================================================================
    // Get references to all the HTML elements we will be interacting with.

    // Product display
    const display = document.getElementById("display");
    const spinner = document.getElementById("spinner");

    // Category links in the header
    const womenLink = document.getElementById("womenLink");
    const menLink = document.getElementById("menLink");
    const elecLink = document.getElementById("ElecLink");
    const jeweLink = document.getElementById("JeweLink");

    // "Quick View" Modal elements
    const modal = document.querySelector(".setALarm");
    const closeModalBtn = document.querySelector(".cancel");
    const displayedImage = document.getElementById("displayedImage");
    const displayTitle = document.getElementById("displayTitle");
    const displayPrice = document.getElementById("displayPrice");
    const displayDescription = document.getElementById("displayDescription");
    const addToCartBtn = document.getElementById("CartBTN");
    const quantityInput = document.getElementById("quantityInput");

    // Cart count display in the header
    const cartCountElements = document.querySelectorAll(".cart-num");

    // Header for sticky effect
    const header = document.querySelector("header.fixed");

    // Sections for fade-in effect on scroll
    const sectionsToAnimate = document.querySelectorAll('.section');


    // =========================================================================
    // --- 2. API & STATE MANAGEMENT ---
    // =========================================================================
    // Base URL for the Fake Store API
    const baseUrl = "https://fakestoreapi.com/products";

    // A variable to temporarily hold the current product ID for the modal
    let currentProductId = null;


    // =========================================================================
    // --- 3. CART LOGIC (using Local Storage) ---
    // =========================================================================
    // Since we don't have a backend, we'll save the cart in the user's browser.

    /**
     * Retrieves the cart from localStorage.
     * @returns {Array} The cart array.
     */
    const getCart = () => {
        const cart = localStorage.getItem('reid_cart');
        return cart ? JSON.parse(cart) : [];
    };

    /**
     * Saves the cart to localStorage.
     * @param {Array} cart - The cart array to save.
     */
    const saveCart = (cart) => {
        localStorage.setItem('reid_cart', JSON.stringify(cart));
    };

    /**
     * Updates the cart item count displayed in the header.
     */
    const updateCartCount = () => {
        const cart = getCart();
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountElements.forEach(el => {
            el.textContent = `${totalItems} item(s)`;
        });
    };


    // =========================================================================
    // --- 4. PRODUCT FETCHING & DISPLAY ---
    // =========================================================================

    /**
     * Fetches products from a given API URL and displays them on the page.
     * @param {string} url - The API endpoint to fetch products from.
     */
    const fetchAndDisplayProducts = async (url) => {
        spinner.classList.remove("d-none"); // Show loading spinner
        display.innerHTML = ""; // Clear previous products

        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const products = await response.json();

            products.forEach(product => {
                const cardHTML = `
                    <div class="card position-relative">
                        <img src="${product.image}" class="card-img-top" alt="${product.title}">
                        <div class="card-body">
                            <p class="card-text text-muted small">${product.category}</p>
                            <p class="card-title fw-bold">${product.title.slice(0, 30)}...</p>
                            <p class="card-text fs-5 text-danger fw-bold">$${product.price.toFixed(2)}</p>
                        </div>
                        <button class="bottom-button quick-view-btn" data-product-id="${product.id}">
                            Quick View
                        </button>
                    </div>
                `;
                display.innerHTML += cardHTML;
            });
        } catch (error) {
            display.innerHTML = `<p class="text-center text-danger">Failed to load products. Please try again later.</p>`;
            console.error("Fetch error:", error);
        } finally {
            spinner.classList.add("d-none"); // Hide loading spinner
        }
    };

    /**
     * Fetches details for a single product and shows them in the modal.
     * @param {string} productId - The ID of the product to show.
     */
    const showProductDetails = async (productId) => {
        try {
            const response = await fetch(`${baseUrl}/${productId}`);
            const product = await response.json();

            // Populate the modal with details
            displayedImage.src = product.image;
            displayTitle.textContent = product.title;
            displayPrice.textContent = `$${product.price.toFixed(2)}`;
            displayDescription.textContent = product.description;
            currentProductId = product.id; // Store the ID for the "Add to Cart" button

            // Show the modal
            modal.style.display = "block";
        } catch (error) {
            console.error("Error fetching product details:", error);
            alert("Could not load product details.");
        }
    };


    // =========================================================================
    // --- 5. UI ENHANCEMENTS ---
    // =========================================================================

    /**
     * Handles the sticky header effect on scroll.
     */
    const handleStickyHeader = () => {
        if (window.scrollY > 50) {
            header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        } else {
            header.style.boxShadow = 'none';
        }
    };

    /**
     * Handles the fade-in effect for sections as they enter the viewport.
     */
    const handleFadeInOnScroll = () => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = 1;
                    observer.unobserve(entry.target); // Stop observing once it's visible
                }
            });
        }, {
            threshold: 0.1
        }); // Trigger when 10% of the element is visible

        sectionsToAnimate.forEach(section => {
            section.style.opacity = 0; // Initially hide the sections
            section.style.transition = 'opacity 0.6s ease-in-out';
            observer.observe(section);
        });
    };


    // =========================================================================
    // --- 6. EVENT LISTENERS ---
    // =========================================================================

    // Clicks on category links
    womenLink.addEventListener("click", (e) => {
        e.preventDefault();
        fetchAndDisplayProducts(`${baseUrl}/category/women's clothing`);
    });
    menLink.addEventListener("click", (e) => {
        e.preventDefault();
        fetchAndDisplayProducts(`${baseUrl}/category/men's clothing`);
    });
    elecLink.addEventListener("click", (e) => {
        e.preventDefault();
        fetchAndDisplayProducts(`${baseUrl}/category/electronics`);
    });
    jeweLink.addEventListener("click", (e) => {
        e.preventDefault();
        fetchAndDisplayProducts(`${baseUrl}/category/jewelery`);
    });

    // Clicks on "Quick View" buttons (using event delegation)
    display.addEventListener('click', (e) => {
        if (e.target && e.target.classList.contains('quick-view-btn')) {
            const productId = e.target.dataset.productId;
            showProductDetails(productId);
        }
    });

    // Click on the modal's close button
    closeModalBtn.addEventListener("click", () => {
        modal.style.display = "none";
        currentProductId = null; // Reset the current product ID
        quantityInput.value = 1; // Reset quantity
    });

    // Click on the "ADD TO CART" button
    addToCartBtn.addEventListener("click", () => {
        if (currentProductId) {
            const cart = getCart();
            const quantity = parseInt(quantityInput.value, 10);
            const size = document.getElementById("sizeSelect").value;
            const color = document.getElementById("colorSelect").value;

            // Check if this exact product (with same ID, size, color) is already in the cart
            const existingItem = cart.find(item =>
                item.id === currentProductId && item.size === size && item.color === color
            );

            if (existingItem) {
                // If it exists, just increase the quantity
                existingItem.quantity += quantity;
            } else {
                // If not, add it as a new item
                cart.push({
                    id: currentProductId,
                    quantity: quantity,
                    size: size,
                    color: color,
                    title: displayTitle.textContent,
                    price: parseFloat(displayPrice.textContent.replace('$', '')),
                    image: displayedImage.src
                });
            }

            saveCart(cart);
            updateCartCount();
            alert("Added to cart!");
            closeModalBtn.click(); // Programmatically close the modal
        }
    });

    // Listen for scroll events for the sticky header
    window.addEventListener('scroll', handleStickyHeader);


    // =========================================================================
    // --- 7. INITIAL PAGE LOAD ---
    // =========================================================================
    
    // By default, load the "Women's Clothing" category when the page first opens
    fetchAndDisplayProducts(`${baseUrl}/category/women's clothing`);

    // Update the cart count from any previously saved items
    updateCartCount();

    // Activate the fade-in scroll effect
    handleFadeInOnScroll();

});