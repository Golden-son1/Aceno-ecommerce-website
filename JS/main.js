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
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  increment, 
  collection, 
  query, 
  onSnapshot, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

// ===============================
// ✅ Firebase Config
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
const addToCartButtons = document.querySelectorAll(".add-to-cart");
const cartCountElement = document.querySelector(".cart-num");
const qvAddBtn = document.getElementById("qv-add");

let currentUser = null;

// ===============================
// ✅ Auth State Listener
// ===============================
onAuthStateChanged(auth, (user) => {
  if (user) {
    currentUser = user;
    listenToCart(user.uid);
  } else {
    currentUser = null;
    updateCartCount(0);
  }
});

// ===============================
// ✅ Listen to User Cart (Real-Time)
// ===============================
function listenToCart(userId) {
  const cartItemsRef = collection(db, "carts", userId, "items");
  const q = query(cartItemsRef);

  onSnapshot(q, (snapshot) => {
    let totalItems = 0;
    snapshot.forEach((doc) => {
      totalItems += doc.data().quantity || 0;
    });
    updateCartCount(totalItems);
  });
}

// ===============================
// ✅ Update Cart Count Display
// ===============================
function updateCartCount(count) {
  if (!cartCountElement) return;
  cartCountElement.textContent = `${count} item(s)`;

  cartCountElement.classList.add("bounce");
  setTimeout(() => cartCountElement.classList.remove("bounce"), 500);
}

// ===============================
// ✅ Add to Cart (Main Products)
// ===============================
addToCartButtons.forEach((btn) => {
  btn.addEventListener("click", handleAddToCart);
});

async function handleAddToCart(event) {
  if (!currentUser) {
    alert("Please login or sign up to add items to your cart!");
    window.location.href = "/TML/login.html";
    return;
  }

  const button = event.currentTarget;
  const productElement = button.closest(".product");

  if (!productElement) return alert("Product info not found!");

  const productId = productElement.dataset.productId;
  const productName = productElement.querySelector(".product-info h3")?.textContent || "Unnamed";
  const productPrice = productElement.querySelector(".product-info .price")?.textContent || "$0";
  const productImage = productElement.querySelector(".img-box .front")?.src || "";
  const productDesc = productElement.querySelector(".product-info p")?.textContent || "";

  const cartItemRef = doc(db, "carts", currentUser.uid, "items", productId);

  try {
    const docSnap = await getDoc(cartItemRef);

    if (docSnap.exists()) {
      await updateDoc(cartItemRef, { quantity: increment(1) });
    } else {
      await setDoc(cartItemRef, {
        name: productName,
        price: productPrice,
        image: productImage,
        description: productDesc,
        quantity: 1,
        addedAt: serverTimestamp(),
      });
    }

    button.innerHTML = '<i class="fa-solid fa-check"></i>';
    button.classList.add("added");
    setTimeout(() => {
      button.innerHTML = '<i class="fa-solid fa-cart-shopping"></i>';
      button.classList.remove("added");
    }, 800);

  } catch (error) {
    console.error("❌ Error adding to cart:", error);
    alert("Error adding item to cart. Please try again.");
  }
}

// ===============================
// ✅ QUICK VIEW ADD TO CART LOGIC (FIXED)
// ===============================
if (qvAddBtn) {
  qvAddBtn.addEventListener("click", async () => {
    if (!currentUser) {
      alert("Please login to add items to your cart!");
      window.location.href = "/TML/login.html";
      return;
    }

    // ✅ Get details safely
    const productName = document.getElementById("qv-title")?.textContent?.trim() || "Unnamed";
    const productPrice = document.getElementById("qv-price")?.textContent?.trim() || "$0";
    const productImage = document.querySelector("#qv-main-img img")?.src || "";
    
    // ✅ Explicitly ensure description is from #qv-desc only
    const descElement = document.getElementById("qv-desc");
    const productDesc = descElement ? descElement.innerText.trim() : "No description available";

    const productQty = parseInt(document.getElementById("qv-qty")?.textContent?.trim() || "1");
    const activeSize = document.querySelector("#qv-sizes .size.active");
    const productSize = activeSize ? activeSize.dataset.size : "Default";

    const activeColor = document.querySelector("#qv-colors .color.active");
    const productColor = activeColor ? activeColor.dataset.color : "Default";

    const productId = productName.toLowerCase().replace(/\s+/g, "-");

    const cartItemRef = doc(db, "carts", currentUser.uid, "items", productId);
    const docSnap = await getDoc(cartItemRef);

    try {
      if (docSnap.exists()) {
        await updateDoc(cartItemRef, { quantity: increment(productQty) });
      } else {
        await setDoc(cartItemRef, {
          name: productName,
          price: productPrice,
          image: productImage,
          description: productDesc,  // ✅ Always correct now
          size: productSize,
          color: productColor,
          quantity: productQty,
          addedAt: serverTimestamp(),
        });
      }

      // ✅ Feedback
      qvAddBtn.textContent = "Added!";
      qvAddBtn.disabled = true;
      setTimeout(() => {
        qvAddBtn.textContent = "Add to Cart";
        qvAddBtn.disabled = false;
      }, 1000);
    } catch (err) {
      console.error("❌ Quick View Add to Cart Error:", err);
      alert("Error adding product to cart!");
    }
  });
}


// ===============================
// ✅ Handle Size & Color Selection in Quick View
// ===============================
document.querySelectorAll("#qv-sizes .size").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#qv-sizes .size").forEach(s => s.classList.remove("active"));
    btn.classList.add("active");
  });
});

document.querySelectorAll("#qv-colors .color").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#qv-colors .color").forEach(c => c.classList.remove("active"));
    btn.classList.add("active");
  });
});
