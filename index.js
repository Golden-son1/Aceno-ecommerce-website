// =================================================================
// REID E-COMMERCE SCRIPT (index.js)
// =================================================================

// --- PRELOADER LOGIC ---
const minDisplayTime = 1500; // 1.5 seconds
const startTime = new Date().getTime();

window.addEventListener('load', function() {
    const endTime = new Date().getTime();
    const loadTime = endTime - startTime;
    const remainingTime = minDisplayTime - loadTime;

    const hidePreloader = () => {
        document.getElementById('preloader').classList.add('hidden');
    };

    if (remainingTime > 0) {
        setTimeout(hidePreloader, remainingTime);
    } else {
        hidePreloader();
    }
});


// =================================================================
// });

// --- MAIN APPLICATION LOGIC ---
document.addEventListener("DOMContentLoaded", () => {

    // =================================================
    // WISHLIST SIDEBAR
    // =================================================
    const wishlistSidebar = document.getElementById("wishlist-sidebar");
    const wishlistOverlay = document.getElementById("wishlist-overlay");
    const closeWishlistBtn = document.getElementById("close-wishlist-sidebar");
    const openWishlistBtn = document.getElementById("open-wishlist-sidebar");
    const wishlistItemsContainer = document.getElementById("wishlist-items-container");
    const productWishlistBtns = document.querySelectorAll(".wishlist-btn");

    const getWishlist = () => JSON.parse(localStorage.getItem("wishlist")) || [];
    const saveWishlist = (wishlist) => localStorage.setItem("wishlist", JSON.stringify(wishlist));

    const openSidebar = () => {
        wishlistSidebar.classList.add("show");
        wishlistOverlay.classList.add("show");
        renderWishlistItems();
    };

    const closeSidebar = () => {
        wishlistSidebar.classList.remove("show");
        wishlistOverlay.classList.remove("show");
    };

    const addItemToWishlist = (product) => {
        let wishlist = getWishlist();
        if (!wishlist.some(item => item.id === product.id)) {
            wishlist.push(product);
            saveWishlist(wishlist);
        }
        updateAllHeartIcons();
    };

    const removeItemFromWishlist = (productId) => {
        let wishlist = getWishlist();
        wishlist = wishlist.filter(item => item.id !== productId);
        saveWishlist(wishlist);
        renderWishlistItems();
        updateAllHeartIcons();
    };

    // --- NEW: Updated render function to make items clickable ---
    const renderWishlistItems = () => {
        wishlistItemsContainer.innerHTML = "";
        const wishlist = getWishlist();
        if (wishlist.length === 0) {
            wishlistItemsContainer.innerHTML = '<p class="empty-wishlist-msg">Your wishlist is empty.</p>';
            return;
        }
        wishlist.forEach(item => {
            // Note the new ".wishlist-item-link" div wrapping the content
            const itemHTML = `
                <div class="wishlist-item" data-product-id="${item.id}">
                    <div class="wishlist-item-link">
                        <img src="${item.image}" alt="${item.name}" class="wishlist-item-img">
                        <div class="wishlist-item-info">
                            <h4>${item.name}</h4>
                            <p>${item.price}</p>
                        </div>
                    </div>
                    <button class="wishlist-item-remove">&times;</button>
                </div>`;
            wishlistItemsContainer.innerHTML += itemHTML;
        });
    };

    const updateAllHeartIcons = () => {
        const wishlist = getWishlist();
        const wishlistedIds = wishlist.map(item => item.id);
        productWishlistBtns.forEach(button => {
            const productDiv = button.closest(".product");
            if (!productDiv) return;
            const productId = productDiv.dataset.productId;
            const icon = button.querySelector("i");
            if (wishlistedIds.includes(productId)) {
                button.classList.add("active");
                icon.classList.remove("fa-regular");
                icon.classList.add("fa-solid");
            } else {
                button.classList.remove("active");
                icon.classList.remove("fa-solid");
                icon.classList.add("fa-regular");
            }
        });
    };

    openWishlistBtn.addEventListener("click", openSidebar);
    closeWishlistBtn.addEventListener("click", closeSidebar);
    wishlistOverlay.addEventListener("click", closeSidebar);

    productWishlistBtns.forEach(button => {
        button.addEventListener("click", () => {
            const productDiv = button.closest(".product");
            const productId = productDiv.dataset.productId;
            const isWishlisted = getWishlist().some(item => item.id === productId);

            if (isWishlisted) {
                removeItemFromWishlist(productId);
            } else {
                const product = {
                    id: productId,
                    name: productDiv.querySelector("h3").textContent,
                    price: productDiv.querySelector(".price").textContent,
                    image: productDiv.querySelector(".img-box .front").src
                };
                addItemToWishlist(product);
                openSidebar();
            }
        });
    });

    // --- NEW: Updated event listener for both delete and quick view ---
    wishlistItemsContainer.addEventListener("click", (event) => {
        const itemDiv = event.target.closest(".wishlist-item");
        if (!itemDiv) return; // Exit if the click was not inside an item

        const productId = itemDiv.dataset.productId;

        // Case 1: The user clicked the delete button
        if (event.target.classList.contains("wishlist-item-remove")) {
            removeItemFromWishlist(productId);
        } 
        // Case 2: The user clicked anywhere else on the item
        else if (event.target.closest(".wishlist-item-link")) {
            const wishlist = getWishlist();
            const productData = wishlist.find(item => item.id === productId);
            
            if (productData) {
                closeSidebar(); // Close the wishlist first
                // A small delay ensures the sidebar is closed before the modal opens
                setTimeout(() => {
                    openQuickView(productData);
                }, 300); 
            }
        }
    });

    updateAllHeartIcons();


    // =================================================
    // PRODUCT TABS (WOMEN/MEN)
    // =================================================
    const womensTab = document.querySelector('.sec3-title ul li:nth-child(1) a');
    const mensTab = document.querySelector('.sec3-title ul li:nth-child(2) a');
    const womenProducts = document.querySelector('.product-grid');
    const menProducts = document.getElementById('men-products');

    if (mensTab && menProducts) {
        mensTab.addEventListener('click', (e) => {
            e.preventDefault();
            womenProducts.style.display = 'none';
            menProducts.style.display = 'grid';
            mensTab.classList.add('active');
            womensTab.classList.remove('active');
        });
    }

    if (womensTab) {
        womensTab.addEventListener('click', (e) => {
            e.preventDefault();
            womenProducts.style.display = 'grid';
            if (menProducts) menProducts.style.display = 'none';
            womensTab.classList.add('active');
            if (mensTab) mensTab.classList.remove('active');
        });
        womensTab.classList.add('active');
    };

    


   
    // (The other quick view logic like quantity and size buttons remains the same)
    
    

}); // END OF DOMContentLoaded


// ============================================================
// QUICK VIEW (based on your modal HTML structure)
// ============================================================

const quickViewModal = document.getElementById("quickview");
const qvMainImg = document.querySelector("#qv-main-img img");
const qvThumbs = document.getElementById("qv-thumbs");
const qvTitle = document.getElementById("qv-title");
const qvPrice = document.getElementById("qv-price");
const qvRating = document.getElementById("qv-rating");
const qvDesc = document.getElementById("qv-desc");
const qvQty = document.getElementById("qv-qty");
const qvInc = document.getElementById("qv-inc");
const qvDec = document.getElementById("qv-dec");
const qvColors = document.getElementById("qv-colors");
const qvSizes = document.getElementById("qv-sizes");
const qvAdd = document.getElementById("qv-add");
const qvBuy = document.getElementById("qv-buy");
const qvClose = document.getElementById("qv-close");
const quickViewBtns = document.querySelectorAll(".quick-view-btn");



// --- Open Quick View ---
quickViewBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const product = btn.closest(".product");
    if (!product) return;

    const front = product.querySelector(".front")?.src || "";
    const back = product.querySelector(".back")?.src || "";
    const name = product.querySelector("h3")?.textContent || "Product";
    const price = product.querySelector(".price")?.textContent || "$0.00";
    const desc = product.querySelector(".desc")?.textContent || "This asymmetric polyamide top features a unique, modern design with a flattering silhouette. Its lightweight and durable fabric make it perfect for creating edgy, fashion-forward outfits for various occasions.";

    // Fill modal
    qvMainImg.src = front;
    qvTitle.textContent = name;
    qvPrice.textContent = price;
    qvDesc.textContent = desc;
    qvQty.textContent = "1";

    // Thumbnails
    qvThumbs.innerHTML = "";
    [front, back].forEach((img, i) => {
      if (img) {
        const thumb = document.createElement("img");
        thumb.src = img;
        thumb.alt = `view-${i}`;
        thumb.classList.add("thumb");
        thumb.addEventListener("click", () => (qvMainImg.src = img));
        qvThumbs.appendChild(thumb);
      }
    });

    // Colors (example demo)
    qvColors.innerHTML = `
      <div class="color" style="background:#000" data-color="black"></div>
      <div class="color" style="background:#c0392b" data-color="red"></div>
      <div class="color" style="background:#3498db" data-color="blue"></div>
    `;

    // Reset size selection
    qvSizes.querySelectorAll(".size").forEach(size => size.classList.remove("active"));

    // Show modal
    quickViewModal.classList.add("show");
    document.body.style.overflow = "hidden"; // prevent background scroll
  });
});

// --- Close Quick View ---
qvClose.addEventListener("click", closeQuickView);
quickViewModal.addEventListener("click", (e) => {
  if (e.target === quickViewModal) closeQuickView(); // click outside card closes
});

function closeQuickView() {
  quickViewModal.classList.remove("show");
  document.body.style.overflow = "";
}

// --- Quantity Control ---
qvInc.addEventListener("click", () => {
  qvQty.textContent = Number(qvQty.textContent) + 1;
});
qvDec.addEventListener("click", () => {
  if (Number(qvQty.textContent) > 1)
    qvQty.textContent = Number(qvQty.textContent) - 1;
});

// --- Select Size ---
qvSizes.addEventListener("click", (e) => {
  if (e.target.classList.contains("size")) {
    qvSizes.querySelectorAll(".size").forEach(s => s.classList.remove("active"));
    e.target.classList.add("active");
  }
});

// --- Select Color ---
qvColors.addEventListener("click", (e) => {
  if (e.target.classList.contains("color")) {
    qvColors.querySelectorAll(".color").forEach(c => c.classList.remove("active"));
    e.target.classList.add("active");
  }
});

// ===== QUICK VIEW COLOR SWITCH =====
const colorOptions = document.querySelectorAll('#qv-colors .color');
const mainImg = document.querySelector('#qv-main-img img');

colorOptions.forEach(color => {
  color.addEventListener('click', () => {
    // remove "active" from all
    colorOptions.forEach(c => c.classList.remove('active'));
    color.classList.add('active');

    // get the new image from data attribute
    const newImg = color.getAttribute('data-img');
    if (newImg) {
      mainImg.style.opacity = 0;
      setTimeout(() => {
        mainImg.src = newImg;
        mainImg.style.opacity = 1;
      }, 200);
    }
  });   
});
qvAdd.addEventListener("click", () => {
    alert(`${qvTitle.textContent} added to cart (${currentQty})`);
});
qvBuy.addEventListener("click", () => {
    alert(`Proceeding to checkout with ${qvTitle.textContent}`);
});






