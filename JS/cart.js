// ===============================
// ✅ Firebase Imports
// ===============================
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js";
import { 
  getAuth, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";
import { 
  getFirestore, 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc 
} from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

// ===============================
// ✅ Firebase Configuration
// ===============================
const firebaseConfig = {
  apiKey: "AIzaSyCGGYgvr2huD6L65G56pCeOIE_MMzc3fXQ",
  authDomain: "reid-fashion.firebaseapp.com",
  projectId: "reid-fashion",
  storageBucket: "reid-fashion.firebasestorage.app",
  messagingSenderId: "680159626729",
  appId: "1:680159626729:web:aaa639eff3a9d84ba5b778",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ===============================
// ✅ DOM Elements
// ===============================
const cartItemsContainer = document.getElementById("cart-items-container");
const emptyCartMessage = document.getElementById("empty-cart-message");
const cartSubtotal = document.getElementById("cart-subtotal");
const cartTotalItems = document.getElementById("cart-total-items");
const cartNumElement = document.querySelector(".cart-num");
const checkoutBtn = document.getElementById("checkout-btn");

let currentUser = null;

// ===============================
// ✅ Auth Listener (Fixed)
// ===============================
onAuthStateChanged(auth, user => {
  if (user) {
    currentUser = user;
    loadCartItems(user.uid);
    listenToCartCount(user.uid);
  } else {
    // ✅ Only redirect if we are actually on the cart page
    if (window.location.pathname.includes("cart.html")) {
      window.location.href = "/index.html";
    }
  }
});

// ===============================
// ✅ Load Cart Items
// ===============================
function loadCartItems(userId) {
  const cartRef = collection(db, "carts", userId, "items");
  const q = query(cartRef);

  onSnapshot(q, snapshot => {
    cartItemsContainer.innerHTML = "";
    let subtotal = 0;
    let totalItems = 0;

    if (snapshot.empty) {
      emptyCartMessage.style.display = "block";
    } else {
      emptyCartMessage.style.display = "none";
      snapshot.forEach(docSnap => {
        const item = docSnap.data();
        const itemId = docSnap.id;
        const priceNum = parseFloat(item.price.replace("$", "")) || 0;
        const itemTotal = priceNum * item.quantity;
        subtotal += itemTotal;
        totalItems += item.quantity;

        const tr = document.createElement("tr");
        tr.dataset.itemId = itemId;
        tr.innerHTML = `
          <td data-label="Delete">
            <button class="cart-item-delete" data-id="${itemId}">  <i class="fas fa-trash-alt"></i> </button></button>
          </td>
          <td data-label="Image"><img src="${item.image}" alt="${item.name}"></td>
          <td data-label="Product">${item.name}</td>
          <td data-label="Size">${item.size || "-"}</td>
          <td data-label="Description" class="description">${item.description || "-"}</td>
          <td data-label="Price">${item.price}</td>
          <td data-label="Quantity">
            <button class="quantity-minus-btn" data-id="${itemId}">-</button>
            <input type="number" value="${item.quantity}" readonly>
            <button class="quantity-plus-btn" data-id="${itemId}">+</button>
          </td>
          <td data-label="Total">$${itemTotal.toFixed(2)}</td>
        `;
        cartItemsContainer.appendChild(tr);
      });
    }

    cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    cartTotalItems.textContent = totalItems;
    cartNumElement.textContent = `${totalItems} item(s)`;

    attachEventListeners();
  });
}

// ===============================
// ✅ Attach Button Events
// ===============================
function attachEventListeners() {
  document.querySelectorAll(".quantity-minus-btn").forEach(btn => {
    btn.onclick = e => updateQuantity(e.target.dataset.id, -1);
  });
  document.querySelectorAll(".quantity-plus-btn").forEach(btn => {
    btn.onclick = e => updateQuantity(e.target.dataset.id, 1);
  });
  document.querySelectorAll(".cart-item-delete").forEach(btn => {
    btn.onclick = e => deleteItem(e.target.dataset.id);
  });
}

// ===============================
// ✅ Update Quantity
// ===============================
async function updateQuantity(itemId, change) {
  if (!currentUser) return;
  const itemRef = doc(db, "carts", currentUser.uid, "items", itemId);
  const docSnap = await getDoc(itemRef);

  if (!docSnap.exists()) return;

  const currentQty = docSnap.data().quantity || 0;
  const newQty = currentQty + change;

  if (newQty > 0) {
    await updateDoc(itemRef, { quantity: newQty });
  } else {
    await deleteDoc(itemRef);
  }
}

// ===============================
// ✅ Delete Item
// ===============================
async function deleteItem(itemId) {
  if (!currentUser) return;
  if (!confirm("Are you sure you want to remove this item?")) return;
  const itemRef = doc(db, "carts", currentUser.uid, "items", itemId);
  await deleteDoc(itemRef);
}

// ===============================
// ✅ Listen to Cart Count
// ===============================
function listenToCartCount(userId) {
  const cartRef = collection(db, "carts", userId, "items");
  onSnapshot(cartRef, snapshot => {
    let totalItems = 0;
    snapshot.forEach(doc => {
      const data = doc.data();
      totalItems += data.quantity || 0;
    });
    cartNumElement.textContent = `${totalItems} item(s)`;
  });
}

// ===============================
// ✅ Checkout Button
// ===============================
// ===============================
// ✅ Checkout Button Functionality
// ===============================
checkoutBtn?.addEventListener("click", () => {
  if (!currentUser) {
    alert("Please log in or sign up to proceed to checkout.");
    window.location.href = "/TML/login.html";
    return;
  }

  // Check if there are items in the cart
  const totalItems = parseInt(cartTotalItems.textContent || "0");

  if (totalItems === 0) {
    alert("Your cart is empty! Add some items before checking out.");
    return;
  }

  // ✅ Proceed to checkout page
  window.location.href = "/TML/checkout.html";
});

